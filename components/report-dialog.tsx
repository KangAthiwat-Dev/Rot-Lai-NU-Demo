import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RoadId } from "@/lib/campus";
import { Icon } from "./icon";

const incidentTypes = [
  { id: "road-damage", label: "แจ้งถนนชำรุด", icon: "road" },
  { id: "accident", label: "แจ้งอุบัติเหตุ", icon: "flag" },
] as const;

export type ReportRequest =
  | { source: "light"; road: { id: RoadId; name: string } }
  | { source: "route"; routeName: string; roads: readonly { id: RoadId; name: string }[]; selectedRoad?: RoadId };

type ReportType = "broken-light" | (typeof incidentTypes)[number]["id"];
const storageKey = "rot-lai-nu:reports";

export function ReportDialog({ request, onClose }: { request: ReportRequest; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const light = request.source === "light";
  const [type, setType] = useState<ReportType | "">(light ? "broken-light" : "");
  const [roadId, setRoadId] = useState<RoadId | "">(light ? request.road.id : request.selectedRoad ?? "");
  const [description, setDescription] = useState("");
  const [saved, setSaved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  function saveReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!type || !roadId || saved) return;
    try {
      const existing = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (!Array.isArray(existing)) throw new Error("Invalid report history");
      localStorage.setItem(storageKey, JSON.stringify([...existing, {
        type,
        roadId,
        description: description.trim(),
        reportedAt: new Date().toISOString(),
      }]));
      setSaved(true);
    } catch {
      setSaveFailed(true);
    }
  }

  const close = () => dialog.current?.close();

  return (
    <dialog ref={dialog} className="report-dialog panel" aria-labelledby="report-title" onClose={onClose}>
      <div className="card-heading">
        <span className="heading-icon"><Icon name={light ? "lamp" : "flag"} size={17} /></span>
        <h2 id="report-title">{light ? "แจ้งไฟเสีย" : "แจ้งเหตุบนเส้นทาง"}</h2>
        <button type="button" className="report-dismiss" onClick={close} aria-label="ปิดฟอร์มแจ้งเหตุ"><Icon name="close" size={17} /></button>
      </div>
      {saved ? (
        <>
          <p className="report-context" role="status">บันทึกในเดโมแล้ว รายงานเก็บในเบราว์เซอร์นี้</p>
          <div className="report-actions"><button type="button" className="report-submit" onClick={close}>ปิด</button></div>
        </>
      ) : (
        <form className="report-form" onSubmit={saveReport}>
          <p className="report-context">{light ? request.road.name : request.routeName}</p>
          {!light && <>
            <fieldset className="report-types">
              <legend>ประเภทเหตุ</legend>
              <div>
                {incidentTypes.map(item => (
                  <label key={item.id} className="report-type">
                    <input type="radio" name="incident-type" value={item.id} checked={type === item.id} required
                      onChange={() => setType(item.id)} />
                    <Icon name={item.icon} size={15} />{item.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="report-field">ช่วงถนน
              <select value={roadId} onChange={event => setRoadId(event.target.value as RoadId | "")} required>
                <option value="" disabled>เลือกช่วงถนน</option>
                {request.roads.map(road => <option key={road.id} value={road.id}>{road.name}</option>)}
              </select>
            </label>
          </>}
          <label className="report-field">รายละเอียดเพิ่มเติม
            <textarea value={description} maxLength={400} rows={3} onChange={event => setDescription(event.target.value)} />
          </label>
          <p className="report-note">รายงานจำลองจะบันทึกไว้ในเบราว์เซอร์นี้</p>
          {saveFailed && <p className="report-error" role="alert">บันทึกรายงานไม่สำเร็จ กรุณาลองอีกครั้ง</p>}
          <div className="report-actions">
            <button type="button" className="report-button" onClick={close}>ยกเลิก</button>
            <button type="submit" className="report-submit">บันทึกรายงาน</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
