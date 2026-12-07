export type FormatId = 'ketentuan' | 'need' | 'post';

export interface JapostFormat {
  id: FormatId;
  index: string;
  menu: string;
  title: string;
  badge: string;
  body: string;
}

export const formats: JapostFormat[] = [
  {
    id: 'ketentuan',
    index: '01',
    menu: 'KETENTUAN JAPOST',
    title: 'KETENTUAN JAPOST',
    badge: 'WAJIB DIBACA',
    body: `* KETENTUAN JAPOST DI SINI :


ᛝ SAVE NOMOR GW
ᛝ WAJIB JOIN SALURAN
ᛝ FEE RAMAH DI KANTONG
ᛝ SETIAP JAPOST, MC / REKBER GW


Link Saluran Utama :
https://whatsapp.com/channel/0029VbARY7wDzgTJRNATIb3t


*#SEMOGA AKUN KALIAN CEPAT SOLD, TRANSAKSI LANCAR, REZEKI MAKIN DERAS. AAMIIN!*`,
  },
  {
    id: 'need',
    index: '02',
    menu: 'FORMAT JASA NEED',
    title: 'FATRA STORE — JASA NEED',
    badge: 'PENCARI',
    body: `*[ PENCARI BUKAN ADMIN ]*


NOMOR PENCARI :
BUDGET :
LOGIN :
SPEK :


ᛝ Trx wajib rekber Fatra Store ya
ᛝ Penawaran langsung ke nomor pencari


📌 *Kontak Fatra Store :*
📞 WA Japost : 089636633462
📞 WA Rekber : 0895333388835


*SELAIN NO DI ATAS ITU CLONE YA*`,
  },
  {
    id: 'post',
    index: '03',
    menu: 'FORMAT JASA POST',
    title: 'FATRA STORE — JASA POST',
    badge: 'PENJUAL',
    body: `*[ BUKAN AKUN ADMIN ]*


NOMOR PENJUAL :
SPEK AKUN :
HARGA :
LOGIN :


ᛝ Trx wajib rekber Fatra Store ya
ᛝ Nego langsung ke nomor penjual


📌 *Kontak Fatra Store :*
📞 WA Japost : 089636633462
📞 WA Rekber : 0895333388835


*SELAIN NO DI ATAS ITU CLONE YA*`,
  },
];

export const formatById = (id: FormatId): JapostFormat => {
  const format = formats.find((item) => item.id === id);

  if (!format) {
    throw new Error(`Format tidak ditemukan: ${id}`);
  }

  return format;
};

export const copyAllText = formats
  .map((format) => `=== ${format.menu} ===\n\n${format.body}`)
  .join('\n\n\n');
