import { Flag, Star } from "lucide-react";
import { useState } from "react";
import { submit } from "./api.ts";
import { Dialog } from "./Dialog.tsx";
import { type Feedback, type Item, type Reason, reasons, type Summary } from "./domain.ts";

export function FeedbackForm({ doc, update }: { doc: Item; update: (v: Summary) => void }) {
  const [draft, pick] = useState<number | null>(null);
  const stars = draft ?? doc.myStars ?? 0;
  const [reporting, toggle] = useState(false);
  const [reason, choose] = useState<Reason | null>(doc.myReason);
  const [busy, wait] = useState(false);
  const [message, say] = useState("");
  const [error, fail] = useState(false);
  async function send(value: Feedback) {
    if (busy) return;
    wait(true);
    say("");
    fail(false);
    try {
      const stats = await submit(doc.id, value);
      update(stats);
      if ("stars" in value) pick(null);
      say("stars" in value ? "Đã lưu đánh giá của bạn." : "Đã lưu báo cáo của bạn.");
      toggle(false);
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  function cancel() {
    if (!busy) {
      toggle(false);
      fail(false);
    }
  }
  const errorMsg = error && <p role="alert">Chưa lưu được. Kiểm tra kết nối, cho phép cookie rồi thử lại.</p>;
  return (
    <div className="feedback">
      <h4>Đánh giá của bạn {doc.myStars && <small>Đã lưu {doc.myStars}/5</small>}</h4>
      <div className="stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            className="icon"
            aria-label={`${n} sao`}
            key={n}
            aria-pressed={stars === n}
            onClick={() => {
              pick(n);
              fail(false);
              say("");
            }}
            disabled={busy}
          >
            <Star size={26} fill={n <= stars ? "#ffb224" : "none"} />
          </button>
        ))}
        <span>{stars || "–"}/5</span>
      </div>
      <button
        className="secondary"
        type="button"
        onClick={() => send({ stars })}
        disabled={!stars || stars === doc.myStars || busy}
      >
        {doc.myStars ? "Cập nhật đánh giá" : "Gửi đánh giá"}
      </button>
      <button
        className="report"
        type="button"
        disabled={busy}
        onClick={() => {
          choose(doc.myReason);
          toggle(true);
          say("");
          fail(false);
        }}
      >
        <Flag />
        {doc.myReason ? "Sửa báo cáo" : "Báo cáo tài liệu"}
      </button>
      <p role="status">{busy ? "Đang gửi…" : message}</p>
      {!reporting && errorMsg}
      {doc.myReason && <small className="reported">Bạn đã báo cáo · {reasons[doc.myReason]}</small>}
      <small>Điểm và báo cáo chỉ để tham khảo. Cảnh báo xuất hiện từ 3 báo cáo khác nhau.</small>
      {reporting && (
        <Dialog title="Báo cáo tài liệu" close={cancel}>
          <div className="guide">
            <h3>{doc.title}</h3>
            <p>Mỗi tài liệu chỉ ghi nhận một báo cáo của bạn. Bạn có thể đổi lý do.</p>
            <fieldset>
              <legend>Chọn lý do</legend>
              {(Object.keys(reasons) as Reason[]).map((id) => (
                <label key={id}>
                  <input
                    name="reason"
                    type="radio"
                    checked={reason === id}
                    onChange={() => choose(id)}
                    disabled={busy}
                  />
                  {reasons[id]}
                </label>
              ))}
            </fieldset>
            {errorMsg}
            <div className="buttons">
              <button type="button" onClick={cancel} disabled={busy}>
                Hủy
              </button>
              <button
                type="button"
                className="primary"
                disabled={!reason || reason === doc.myReason || busy}
                onClick={() => reason && send({ reason })}
              >
                {busy ? "Đang gửi…" : doc.myReason ? "Cập nhật báo cáo" : "Gửi báo cáo"}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
