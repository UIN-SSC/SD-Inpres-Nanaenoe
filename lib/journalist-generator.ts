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
  const trimmed = val.trim().replace(/\s+/g, " ");
  return trimmed.length > 0 ? trimmed : fallback;
}

function capitalizeFirst(text: string): string {
  const t = text.trim();
  if (!t) return "";
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function ensurePeriod(text: string): string {
  const t = text.trim();
  if (!t) return "";
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

export function generateJournalisticNews(input: FiveWOneHInput): GeneratedNews {
  const what = clean(input.what, "Kegiatan Sekolah SD Inpres Nanaenoe");
  const who = clean(input.who, "seluruh warga sekolah SD Inpres Nanaenoe");
  const when = clean(input.when, "baru-baru ini");
  const where = clean(
    input.where,
    "lingkungan SD Inpres Nanaenoe, Kecamatan Nanaet Duabesi, Kabupaten Belu"
  );
  const why = clean(
    input.why,
    "meningkatkan mutu pembelajaran sekaligus mempererat kebersamaan dan karakter peserta didik"
  );
  const how = clean(
    input.how,
    "rangkaian acara berlangsung dengan tertib, penuh semangat, dan melibatkan partisipasi aktif seluruh peserta"
  );
  const sourceName = clean(input.sourceName);
  const sourceRole = clean(input.sourceRole, "Pihak Sekolah");
  const sourceQuote = clean(input.sourceQuote);
  const reporter = clean(input.reporter, "Tim Redaksi SD Inpres Nanaenoe");

  const headline = capitalizeFirst(what);
  const excerpt = ensurePeriod(
    `SD Inpres Nanaenoe sukses menyelenggarakan ${what} yang diikuti oleh ${who} pada ${when} di ${where}`
  );

  const paragraphs: string[] = [];

  // Paragraf 1: Lead / Teras Berita (What, Who, When, Where)
  paragraphs.push(
    `NANAENOE, sdinpresnanaenoe.sch.id — ${ensurePeriod(
      `Suasana penuh kehangatan dan kebersamaan mewarnai pelaksanaan ${what} yang digelar oleh SD Inpres Nanaenoe pada ${when}, bertempat di ${where}. Kegiatan ini diikuti secara langsung oleh ${who} dengan penuh antusiasme sejak awal hingga berakhirnya acara`
    )}`
  );

  // Paragraf 2: Latar Belakang & Tujuan Kegiatan (Why)
  const cleanWhy = why.replace(/^(untuk|agar|demi)\s+/i, "");
  paragraphs.push(
    `${ensurePeriod(
      `Penyelenggaraan ${what} ini merupakan bagian dari komitmen sekolah untuk ${cleanWhy}`
    )} Selain menjadi agenda pembinaan rutin di lingkungan satuan pendidikan, momentum ini juga diharapkan mampu menanamkan nilai-nilai luhur Profil Pelajar Pancasila dalam keseharian peserta didik.`
  );

  // Paragraf 3: Jalannya & Rangkaian Kegiatan (How)
  paragraphs.push(
    `Dalam pelaksanaannya, ${ensurePeriod(
      how.charAt(0).toLowerCase() + how.slice(1)
    )} Para guru dan pendamping tampak bahu-membahu mengarahkan jalannya kegiatan agar setiap sesi berlangsung aman, tertib, dan memberi ruang ekspresi yang bermakna bagi seluruh anak didik.`
  );

  // Paragraf 4: Kutipan / Pernyataan Narasumber
  if (sourceName) {
    if (sourceQuote) {
      const formattedQuote = capitalizeFirst(
        sourceQuote.replace(/^[“"]|[”"]$/g, "")
      );
      paragraphs.push(
        `“${formattedQuote},” ungkap ${sourceName}, ${sourceRole}, saat memberikan keterangan di sela-sela kegiatan. Ia menegaskan bahwa dukungan dan kebersamaan seluruh keluarga besar sekolah menjadi kunci utama keberhasilan setiap program pembinaan siswa.`
      );
    } else {
      paragraphs.push(
        `${sourceName} selaku ${sourceRole} menyampaikan apresiasi setinggi-tingginya kepada seluruh panitia, dewan guru, serta peserta didik yang telah berpartisipasi aktif. Menurutnya, kegiatan positif seperti ini sangat penting untuk membangun karakter, kedisiplinan, dan rasa percaya diri anak sejak jenjang sekolah dasar.`
      );
    }
  } else {
    paragraphs.push(
      `Perwakilan dewan guru menyampaikan apresiasi kepada seluruh pihak yang telah mendukung kelancaran kegiatan tersebut. Kebersamaan antara pendidik, siswa, dan orang tua dinilai menjadi fondasi penting dalam menciptakan iklim sekolah yang ramah anak.`
    );
  }

  // Paragraf 5: Dampak & Antusiasme Peserta Didik
  paragraphs.push(
    `Rasa gembira dan semangat kebersamaan terlihat jelas dari raut wajah ${who} sepanjang kegiatan berlangsung. Tidak hanya memperkaya pengalaman belajar di luar rutinitas kelas, kegiatan ini juga mempererat hubungan kekeluargaan antara sekolah, komite, dan masyarakat sekitar Desa Nanaenoe.`
  );

  // Paragraf 6: Penutup & Kredit Pewarta
  paragraphs.push(
    `Melalui terselenggaranya ${what}, SD Inpres Nanaenoe berharap nilai-nilai positif yang telah ditanamkan dapat terus tumbuh dan menjadi bekal berharga bagi generasi penerus bangsa. Ke depan, pihak sekolah berkomitmen untuk terus menghadirkan program-program edukatif yang inspiratif dan berdampak nyata bagi kemajuan peserta didik.\n\nPewarta: ${reporter}`
  );

  return {
    title: headline,
    excerpt,
    content: paragraphs.join("\n\n"),
  };
}
