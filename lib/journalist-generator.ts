export interface FiveWOneHInput {
  what: string;
  who: string;
  when: string;
  where: string;
  why: string;
  how: string;
  sourceName: string;
  sourceRole: string;
  sourceQuote: string;
  reporter: string;
}

export interface GeneratedNews {
  title: string;
  excerpt: string;
  content: string;
}

function clean(val: string, fallback = ""): string {
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function ensurePeriod(text: string): string {
  const t = text.trim();
  if (!t) return "";
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

export function generateJournalisticNews(input: FiveWOneHInput): GeneratedNews {
  const what = clean(input.what, "Kegiatan Sekolah SD Inpres Nanaenoe");
  const who = clean(input.who, "warga sekolah SD Inpres Nanaenoe");
  const when = clean(input.when, "baru-baru ini");
  const where = clean(
    input.where,
    "lingkungan SD Inpres Nanaenoe, Kecamatan Nanaet Duabesi, Kabupaten Belu"
  );
  const why = clean(
    input.why,
    "meningkatkan kualitas pembelajaran serta mempererat kebersamaan seluruh warga sekolah"
  );
  const how = clean(
    input.how,
    "Kegiatan berlangsung dengan tertib, lancar, dan penuh antusiasme dari seluruh peserta yang hadir"
  );
  const sourceName = clean(input.sourceName);
  const sourceRole = clean(input.sourceRole, "Pihak Sekolah");
  const sourceQuote = clean(input.sourceQuote);
  const reporter = clean(input.reporter, "Tim Redaksi SD Inpres Nanaenoe");

  const headline = what;
  const excerpt = ensurePeriod(
    `SD Inpres Nanaenoe menggelar ${what} yang diikuti oleh ${who} pada ${when} bertempat di ${where}`
  );

  const paragraphs: string[] = [];

  // Lead paragraph (5W: What, Who, When, Where)
  paragraphs.push(
    `NANAENOE, sdinpresnanaenoe.sch.id — ${ensurePeriod(
      `SD Inpres Nanaenoe melaksanakan kegiatan ${what} yang diikuti oleh ${who} pada ${when}, bertempat di ${where}`
    )}`
  );

  // Body 1: Why (Tujuan) & How (Jalannya kegiatan)
  const whySentence = `Kegiatan ini diselenggarakan dengan tujuan untuk ${why.replace(/^(untuk|agar)\s+/i, "")}`;
  paragraphs.push(`${ensurePeriod(whySentence)} ${ensurePeriod(how)}`);

  // Body 2: Narasumber & Kutipan Langsung
  if (sourceName) {
    if (sourceQuote) {
      paragraphs.push(
        `“${sourceQuote.replace(/^[“"]|[”"]$/g, "")},” ujar ${sourceName}, ${sourceRole}, saat ditemui di sela-sela kegiatan.`
      );
    } else {
      paragraphs.push(
        `${sourceName} selaku ${sourceRole} menyampaikan apresiasi kepada seluruh pihak yang telah mendukung kelancaran kegiatan tersebut dan berharap semangat positif ini terus terjaga di lingkungan sekolah.`
      );
    }
  }

  // Closing paragraph
  paragraphs.push(
    `Melalui terselenggaranya ${what}, pihak sekolah berharap seluruh peserta didik semakin termotivasi untuk berkembang secara akademik maupun karakter.\n\nPewarta: ${reporter}`
  );

  return {
    title: headline,
    excerpt,
    content: paragraphs.join("\n\n"),
  };
}
