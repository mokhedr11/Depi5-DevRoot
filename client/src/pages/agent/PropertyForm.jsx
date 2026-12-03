import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { propertyApi } from '../../services';
import { useAsync, useBusy } from '../../hooks/useAsync';
import { useUI } from '../../context/UIContext';
import { Button, Input, Select, Textarea } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { ConfirmDialog } from '../../components/ui/Modal';
import { ErrorState, Loading, PageHeader } from '../../components/ui/Display';
import { IMAGE_TYPES, MAX_IMAGE, validate, v } from '../../utils/validators';

const EMPTY = { title: '', location: '', type: 'apartment', price: '', bedrooms: '', bathrooms: '', area_m2: '', description: '' };

export default function PropertyForm({ edit }) {
  const { t, toast, errMsg } = useUI();
  const nav = useNavigate();
  const { id } = useParams();
  const [f, setF] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const [files, setFiles] = useState([]); // { file, url }
  const [fileErr, setFileErr] = useState('');
  const [existing, setExisting] = useState([]);
  const [delImg, setDelImg] = useState(null);
  const input = useRef(null);
  const loaded = useAsync(() => (edit ? propertyApi.get(id) : Promise.resolve(null)), [edit, id]);
  useEffect(() => {
    const p = loaded.data;
    if (!p) return;
    setF({ title: p.title, location: p.location, type: p.type, price: p.price, bedrooms: p.bedrooms ?? '', bathrooms: p.bathrooms ?? '', area_m2: p.area_m2 ?? '', description: p.description || '' });
    setExisting(p.images || []);
  }, [loaded.data]);
  useEffect(() => () => files.forEach((x) => URL.revokeObjectURL(x.url)), []); // eslint-disable-line

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pick = (e) => {
    const list = Array.from(e.target.files || []);
    const ok = []; let bad = '';
    for (const file of list) {
      if (!IMAGE_TYPES.includes(file.type)) bad = t.photoType;
      else if (file.size > MAX_IMAGE) bad = t.photoSize;
      else ok.push({ file, url: URL.createObjectURL(file) });
    }
    setFileErr(bad);
    setFiles((cur) => [...cur, ...ok]);
    e.target.value = '';
  };
  const dropFile = (i) => setFiles((cur) => { URL.revokeObjectURL(cur[i].url); return cur.filter((_, k) => k !== i); });

  const [submit, busy] = useBusy(async (e) => {
    e.preventDefault();
    const ve = validate(f, { title: [v.minLen(3)], location: [v.required], price: [v.price], bedrooms: [v.int(50)], bathrooms: [v.int(50)], area_m2: [v.int(100000)] });
    setErrs(Object.fromEntries(Object.entries(ve).map(([k, key]) => [k, t[key]])));
    if (Object.keys(ve).length) { toast.error(t.fixFields); return; }
    const body = { ...f, price: Number(f.price), bedrooms: f.bedrooms === '' ? null : Number(f.bedrooms), bathrooms: f.bathrooms === '' ? null : Number(f.bathrooms), area_m2: f.area_m2 === '' ? null : Number(f.area_m2) };
    let propId = id;
    try {
      if (edit) await propertyApi.update(id, body);
      else propId = (await propertyApi.create(body)).id;
    } catch (err) {
      toast.error(errMsg(err));
      setErrs(Object.fromEntries((err.details || []).map((x) => [x.field, x.message])));
      return;
    }
    let failed = 0;
    for (const x of files) { try { await propertyApi.uploadImage(propId, x.file); } catch { failed++; } }
    if (failed) { toast.error(t.someUploadsFailed(failed)); if (!edit) { nav(`/agent/edit/${propId}`); return; } }
    else toast.success(edit ? t.updated : t.created);
    nav('/agent/properties');
  });

  const removeImage = async () => {
    try { await propertyApi.deleteImage(id, delImg.id); setExisting((l) => l.filter((x) => x.id !== delImg.id)); toast.success(t.photoDeleted); }
    catch (e) { toast.error(errMsg(e)); }
    setDelImg(null);
  };
  const makeCover = async (im) => {
    try { await propertyApi.coverImage(id, im.id); setExisting((l) => [im, ...l.filter((x) => x.id !== im.id)]); toast.success(t.coverSet); }
    catch (e) { toast.error(errMsg(e)); }
  };

  if (edit && loaded.loading && !loaded.data) return <Loading height={300} />;
  if (edit && loaded.error) return <ErrorState error={loaded.error} onRetry={loaded.reload} />;
  return (
    <>
      <PageHeader crumbs={<Link to="/agent/properties">{t.manageProperties}</Link>} title={edit ? t.editProperty : t.registerTitle} />
      <form className="panel panel-pad" style={{ maxWidth: 820 }} onSubmit={submit} noValidate>
        <div className="form-grid">
          <Input className="full" id="p-title" label={t.title} required maxLength={150} value={f.title} onChange={set('title')} error={errs.title} />
          <Input className="full" id="p-loc" label={t.location} required maxLength={200} value={f.location} onChange={set('location')} error={errs.location} />
          <Select id="p-type" label={t.type} value={f.type} onChange={set('type')} options={[['apartment', t.t_apartment], ['duplex', t.t_duplex], ['studio', t.t_studio], ['villa', t.t_villa]]} />
          <Input id="p-price" label={`${t.price} (${t.egp})`} required inputMode="decimal" value={f.price} onChange={set('price')} error={errs.price} />
          <Input id="p-beds" label={t.beds} inputMode="numeric" value={f.bedrooms} onChange={set('bedrooms')} error={errs.bedrooms} />
          <Input id="p-baths" label={t.baths} inputMode="numeric" value={f.bathrooms} onChange={set('bathrooms')} error={errs.bathrooms} />
          <Input className="full" id="p-area" label={`${t.areaLabel} (${t.area})`} inputMode="numeric" value={f.area_m2} onChange={set('area_m2')} error={errs.area_m2} />
          <Textarea className="full" id="p-desc" label={t.description} rows="4" maxLength={2000} value={f.description} onChange={set('description')} help={`${f.description.length}/2000`} />

          <div className="field full">
            <label>{t.photos}</label>
            {edit && existing.length > 0 && (
              <div className="img-edit">
                {existing.map((im, i) => (
                  <figure key={im.id}>
                    <img src={im.file_path} alt="" />
                    {i === 0 && <span className="cover-tag">{t.cover}</span>}
                    <div className="tools">
                      {i !== 0 ? <button type="button" onClick={() => makeCover(im)} aria-label={t.makeCover} title={t.makeCover}><Icon name="star" size={16} /></button> : <span />}
                      <button type="button" className="del" onClick={() => setDelImg(im)} aria-label={t.delete}><Icon name="trash" size={16} /></button>
                    </div>
                  </figure>
                ))}
              </div>
            )}
            {files.length > 0 && (
              <div className="img-edit">
                {files.map((x, i) => (
                  <figure key={x.url}>
                    <img src={x.url} alt="" />
                    <div className="tools"><span /><button type="button" className="del" onClick={() => dropFile(i)} aria-label={t.remove}><Icon name="close" size={16} /></button></div>
                  </figure>
                ))}
              </div>
            )}
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={pick} className="sr-only" id="p-imgs" />
            <div><Button variant="ghost" type="button" onClick={() => input.current.click()}><Icon name="upload" size={18} /> {t.addPhotos}</Button></div>
            <span className="help">{t.uploadImages}</span>
            {fileErr && <span className="err" role="alert">{fileErr}</span>}
          </div>
        </div>
        <div className="form-actions" style={{ marginTop: 24 }}>
          <Button variant="gold" type="submit" busy={busy}>{t.save}</Button>
          <Link className="btn btn-ghost" to="/agent/properties">{t.cancel}</Link>
        </div>
      </form>
      {delImg && <ConfirmDialog tone="bad" title={t.deletePhotoQ} body={t.deletePhotoExplain} yesLabel={t.yesDelete} onYes={removeImage} onClose={() => setDelImg(null)} />}
    </>
  );
}
