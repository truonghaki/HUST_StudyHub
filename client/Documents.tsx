import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Presentation,
  Star,
  UserRound,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { readPDF } from "./api.ts";
import { Dialog } from "./Dialog.tsx";
import { type Item, type Summary, types, warn } from "./domain.ts";
import { FeedbackForm } from "./FeedbackForm.tsx";
import { PdfPane } from "./PdfPane.tsx";

function DownloadButton({ doc, full = false }: { doc: Item; full?: boolean }) {
  const [state, status] = useState<"idle" | "loading" | "error" | "done">("idle");
  async function download() {
    if (state === "loading") return;
    try {
      status("loading");
      const data = await readPDF(doc);
      const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.isDemo ? doc.filePath : `${doc.course.code}-${doc.id}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status("done");
    } catch {
      status("error");
    }
  }
  return (
    <div className="download">
      <button
        className={full ? "primary" : "icon"}
        type="button"
        disabled={state === "loading"}
        onClick={download}
        title="Tải PDF"
        aria-label={`Tải PDF ${doc.title}`}
      >
        <Download className={state === "loading" ? "pulse" : ""} />
        {full && (state === "loading" ? "Đang tải…" : "Tải PDF")}
        {state === "done" && (
          <span className="screen-reader" role="status">
            Đã gửi tệp tới trình duyệt
          </span>
        )}
      </button>
      {state === "error" && <span role="alert">Tải thất bại. Hãy thử lại.</span>}
    </div>
  );
}
function Rating({ doc }: { doc: Item }) {
  return (
    <span
      className="rating"
      title={doc.votes ? `${doc.votes} lượt đánh giá, ${doc.sampleVotes} lượt mẫu` : "Chưa có đánh giá"}
    >
      <Star size={17} fill={doc.votes ? "#f7ac21" : "none"} />
      {doc.votes ? (
        <>
          <b>{doc.average?.toFixed(1)}</b>
          <span>({doc.votes})</span>
          {doc.sampleVotes > 0 && <small>gồm {doc.sampleVotes} mẫu</small>}
        </>
      ) : (
        "Chưa có đánh giá"
      )}
    </span>
  );
}
function Details({ doc, children }: { doc: Item; children?: ReactNode }) {
  const Icon = { past_exam: FileText, lecture_slides: Presentation, summary: BookOpen }[doc.type];
  return (
    <>
      <div className="cardtop">
        <span className={`badge ${doc.type}`}>
          <Icon size={16} />
          {types[doc.type]}
        </span>
        {children}
      </div>
      <h3>{doc.title}</h3>
      <p className="course">
        <strong>{doc.course.code}</strong>
        <span>·</span>
        {doc.course.name}
      </p>
      <div className="meta">
        <span>
          <CalendarDays />
          {doc.semester ? `Kỳ ${doc.semester}` : "Chưa rõ kỳ"}
        </span>
        <span>{doc.yearLabel || "Chưa rõ năm"}</span>
      </div>
      <div className="meta">
        <span>
          <UserRound />
          {doc.sourceLabel || "Chưa rõ nguồn"}
        </span>
        {doc.isDemo && <span>Dữ liệu mẫu</span>}
      </div>
      {warn(doc) && (
        <p className="warning">
          <AlertTriangle size={16} />
          {doc.sampleReports === doc.reports ? "Cảnh báo mẫu" : "Có báo cáo từ cộng đồng"} ({doc.reports})
          {doc.sampleReports > 0 && doc.sampleReports < doc.reports && ` · ${doc.sampleReports} mẫu`}
        </p>
      )}
    </>
  );
}

type SaveProps = { doc: Item; saved: boolean; toggle: () => void };
function Save({ doc, saved, toggle }: SaveProps) {
  return (
    <button
      type="button"
      className="icon save"
      aria-pressed={saved}
      aria-label={`${saved ? "Bỏ lưu" : "Lưu"} ${doc.title}`}
      title={saved ? "Bỏ lưu" : "Lưu tài liệu"}
      onClick={toggle}
    >
      <Bookmark fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({ doc, saved, toggle, open }: SaveProps & { open: () => void }) {
  return (
    <article>
      <Details doc={doc}>
        <Save doc={doc} saved={saved} toggle={toggle} />
      </Details>
      <div className="actions">
        <Rating doc={doc} />
        <button className="preview" type="button" onClick={open}>
          <Eye />
          Xem trước
        </button>
        <DownloadButton doc={doc} />
      </div>
    </article>
  );
}
type PreviewProps = SaveProps & {
  update: (v: Summary) => void;
  related: Item[];
  open: (id: string) => void;
  close: () => void;
  storageError: boolean;
  stale: boolean;
};
export function Preview({
  doc,
  saved,
  toggle,
  close,
  update,
  related,
  open,
  storageError,
  stale,
}: PreviewProps) {
  const [expanded, expand] = useState(false);
  const [info, panel] = useState(false);
  return (
    <Dialog
      title={doc.title}
      close={close}
      onEscape={() => (expanded ? expand(false) : close())}
      layout={`wide ${expanded ? "expanded" : ""} ${info ? "show-info" : ""}`}
      tools={
        <div className="preview-tools">
          <Save doc={doc} saved={saved} toggle={toggle} />
          <DownloadButton doc={doc} full />
        </div>
      }
    >
      {storageError && <p role="alert">Không lưu được dấu trang. Kiểm tra quyền lưu của trình duyệt.</p>}
      {stale && (
        <p role="status" className="offline">
          Chưa cập nhật được phản hồi mới.
        </p>
      )}
      <div className="reader-tabs">
        <button type="button" onClick={() => panel(false)} aria-pressed={!info}>
          Đọc PDF
        </button>
        <button type="button" onClick={() => panel(true)} aria-pressed={info}>
          Thông tin & đánh giá
        </button>
      </div>
      <div className="split">
        <PdfPane
          doc={doc}
          expanded={expanded}
          expand={() => {
            panel(false);
            expand(!expanded);
          }}
        />
        <section className="side" aria-label="Thông tin tài liệu">
          <Details doc={doc} />
          <Rating doc={doc} />
          {doc.isDemo && (
            <small className="breakdown">
              {doc.votes - doc.sampleVotes} đánh giá từ người dùng · {doc.reports - doc.sampleReports} báo cáo
              từ người dùng{doc.sampleReports > 0 && ` · ${doc.sampleReports} báo cáo mẫu`}
            </small>
          )}
          <p className="subject">{[...doc.keywords, doc.language || "Chưa rõ ngôn ngữ"].join(" · ")}</p>
          {doc.readOnly ? (
            <p className="subject">Bản xem thử chỉ hiển thị phản hồi mẫu. Chưa mở đánh giá và báo cáo.</p>
          ) : (
            <FeedbackForm doc={doc} update={update} />
          )}
          {related.length > 0 && (
            <section className="related">
              <h4>Cùng học phần</h4>
              {related.map((item) => (
                <button key={item.id} type="button" onClick={() => open(item.id)}>
                  <span>
                    {item.title}
                    <small>
                      {item.semester ? `Kỳ ${item.semester}` : "Chưa rõ kỳ"}
                      {warn(item) && " · Có cảnh báo"}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </section>
          )}
        </section>
      </div>
    </Dialog>
  );
}
