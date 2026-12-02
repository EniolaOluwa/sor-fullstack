import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import ConfirmForm from "@/components/ui/ConfirmForm";
import { deleteTestimonyAction } from "@/features/testimony/actions";
import RangePicker from "@/features/testimony/RangePicker";
import admin from "@/features/testimony/admin.module.css";
import { parseDateRange } from "@/lib/admin-range";
import { formatDateTimeShort } from "@/lib/format";
import { videoThumbnailUrl } from "@/server/cloudinary";
import {
  countTestimoniesByKind,
  listTestimonies,
  type TestimonyWithProgram,
} from "@/server/services/testimonies";

export const metadata: Metadata = {
  title: "Testimonies — Testimony Admin",
};

type ListSearchParams = Promise<{
  range?: string | string[];
  from?: string | string[];
  to?: string | string[];
}>;

const BASE_PATH = "/testimony/admin/testimonies";

export default async function TestimoniesPage({
  searchParams,
}: {
  searchParams: ListSearchParams;
}) {
  await connection();

  const params = await searchParams;
  const range = parseDateRange(params);

  const [rows, counts] = await Promise.all([
    listTestimonies({ from: range.from, to: range.to }),
    countTestimoniesByKind({ from: range.from, to: range.to }),
  ]);

  return (
    <div className={admin.page}>
      <header className={admin.header}>
        <div>
          <h1 className={admin.title}>Testimonies</h1>
          <p className={admin.subtitle}>
            {range.label} · {counts.all} submission
            {counts.all === 1 ? "" : "s"} · {counts.text} written ·{" "}
            {counts.video} video
          </p>
        </div>
        <RangePicker basePath={BASE_PATH} range={range} />
      </header>

      {rows.length === 0 ? (
        <p className={admin.empty}>No testimonies in this range.</p>
      ) : (
        <ul className={admin.list}>
          {rows.map((row) => (
            <TestimonyRow key={row.id} row={row} />
          ))}
        </ul>
      )}
    </div>
  );
}

function TestimonyRow({ row }: { row: TestimonyWithProgram }) {
  const isVideo = row.kind === "video";
  const thumb =
    isVideo && row.videoPublicId
      ? videoThumbnailUrl(row.videoPublicId)
      : null;

  return (
    <li className={admin.row}>
      <span
        className={`${admin.badge}${isVideo ? ` ${admin.badgeVideo}` : ""}`}
      >
        {isVideo ? "Video" : "Written"}
      </span>

      <div className={admin.info}>
        <p className={admin.author}>{row.authorName ?? "Anonymous"}</p>
        <p className={admin.program}>{row.programName ?? "No program"}</p>

        {isVideo ? (
          <div className={admin.videoInfo}>
            {thumb && row.videoUrl && (
              <a
                href={row.videoUrl}
                target="_blank"
                rel="noreferrer"
                className={admin.thumbLink}
              >
                <Image
                  src={thumb}
                  alt=""
                  width={120}
                  height={68}
                  className={admin.thumb}
                />
              </a>
            )}
            <span className={admin.duration}>
              {formatDuration(row.videoDurationSeconds)}
            </span>
            {row.videoUrl && (
              <a
                href={row.videoUrl}
                target="_blank"
                rel="noreferrer"
                className={admin.videoLink}
              >
                Play ↗
              </a>
            )}
          </div>
        ) : (
          <p className={admin.body}>{row.body}</p>
        )}
      </div>

      <div className={admin.rowMeta}>
        <span className={admin.date}>
          {formatDateTimeShort(row.createdAt)}
        </span>
        <ConfirmForm
          action={deleteTestimonyAction}
          message="Delete this testimony? This cannot be undone."
        >
          <input type="hidden" name="id" value={row.id} />
          <button type="submit" className={admin.deleteButton}>
            Delete
          </button>
        </ConfirmForm>
      </div>
    </li>
  );
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "Video";

  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}