import type { EventView, InvitationView, PhotoView, TemplateProps, TimeZone } from "./types";

export type Fixture = Omit<TemplateProps, "actions">;
export type FixtureName = "lengkap" | "minimal" | "panjang" | "padat";

const sizes = [
  [900, 1200],
  [1200, 800],
  [1000, 1000],
  [900, 1200],
  [1200, 900],
  [800, 1200],
];

function photo(id: string, file: string, width = 900, height = 1200, alt = "Foto pengantin"): PhotoView {
  return { id, src: `/demo/${file}.svg`, width, height, alt };
}

function gallery(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const [width, height] = sizes[i % sizes.length];
    return photo(`g${i}`, `g${(i % sizes.length) + 1}`, width, height, `Foto galeri ${i + 1}`);
  });
}

function event(
  id: string,
  name: string,
  start: string,
  end: string | null,
  extra: Partial<EventView> = {},
): EventView {
  return {
    id,
    name,
    startsAt: Date.parse(start),
    endsAt: end ? Date.parse(end) : null,
    timezone: "Asia/Jakarta" as TimeZone,
    venueName: "Pendopo Ndalem Wironegaran",
    address: "Jalan Suryomentaraman Wetan 12, Panembahan, Yogyakarta",
    mapsUrl: "https://maps.google.com/?q=Yogyakarta",
    note: null,
    ...extra,
  };
}

const akad = event("akad", "Akad Nikah", "2027-06-12T08:00:00+07:00", "2027-06-12T10:00:00+07:00");
const resepsi = event("resepsi", "Resepsi", "2027-06-12T11:00:00+07:00", "2027-06-12T14:00:00+07:00", {
  note: "Dimohon mengenakan batik atau kebaya.",
});

const lengkapInvitation: InvitationView = {
  bride: {
    name: "Sinta Maharani",
    nickname: "Sinta",
    parents: "Putri kedua Bapak Hadi Santoso dan Ibu Ratna Dewi",
    photo: photo("bride", "bride", 900, 1200, "Foto Sinta"),
  },
  groom: {
    name: "Bagas Pramudya",
    nickname: "Bagas",
    parents: "Putra pertama Bapak Wirawan dan Ibu Lestari",
    photo: photo("groom", "groom", 900, 1200, "Foto Bagas"),
  },
  openingText:
    "Dengan penuh rasa syukur, kami mengundang Bapak, Ibu, dan teman-teman untuk hadir di hari bahagia kami.",
  additionalInfo: "Parkir tersedia di halaman timur. Mohon tiba 15 menit sebelum acara dimulai.",
  events: [akad, resepsi],
  mainEvent: akad,
  photos: { cover: photo("cover", "cover"), gallery: gallery(6) },
};

const wishes = [
  { id: "w1", name: "Budi & Partner", message: "Selamat menempuh hidup baru. Semoga selalu rukun dan bahagia." },
  { id: "w2", name: "Keluarga Anggraini", message: "Turut berbahagia! Sampai bertemu di Jogja." },
];

const solo = (name: string) => ({ name, nickname: name, parents: null, photo: null });

export const fixtures: Record<FixtureName, Fixture> = {
  lengkap: {
    invitation: lengkapInvitation,
    guest: { name: "Budi & Partner", maxPax: 2 },
    responses: { rsvp: null, wish: null, wishes },
  },
  minimal: {
    invitation: {
      bride: solo("Ayu"),
      groom: solo("Dimas"),
      openingText: null,
      additionalInfo: null,
      events: [event("akad", "Akad Nikah", "2027-06-12T08:00:00+07:00", null, { mapsUrl: null })],
      mainEvent: event("akad", "Akad Nikah", "2027-06-12T08:00:00+07:00", null, { mapsUrl: null }),
      photos: { cover: null, gallery: [] },
    },
    guest: { name: "Rani", maxPax: 1 },
    responses: { rsvp: null, wish: null, wishes: [] },
  },
  panjang: {
    invitation: {
      ...lengkapInvitation,
      bride: {
        ...lengkapInvitation.bride,
        name: "Raden Ajeng Kusumaningtyas Puspitaningrum Wulandari Hadiningrat",
        nickname: "Kusumaningtyas",
        parents:
          "Putri bungsu Bapak Kanjeng Raden Tumenggung Haryo Suryonegoro Hadiningrat dan Ibu Raden Ayu Retnaningdyah Kusumawardhani",
      },
      groom: {
        ...lengkapInvitation.groom,
        name: "Muhammad Alexander Christopher Wibisono Nasution Harahap",
        nickname: "Christopherson",
      },
      events: [
        {
          ...akad,
          name: "Akad Nikah dan Upacara Adat Panggih Pengantin",
          venueName: "Grand Ballroom Balai Kartini Pusat Kebudayaan dan Pertemuan Nasional",
          address:
            "Kompleks Perkantoran Terpadu Blok C-17 Lantai 3, Jalan Jenderal Gatot Subroto Kavling 37, Kelurahan Kuningan Timur, Kecamatan Setiabudi, Jakarta Selatan 12950",
        },
        resepsi,
      ],
    },
    guest: { name: "Bapak Prof. Dr. Ir. Bambang Soedibyo Kartowidjojo, M.Sc. & Keluarga Besar", maxPax: 6 },
    responses: { rsvp: null, wish: null, wishes },
  },
  padat: {
    invitation: {
      ...lengkapInvitation,
      events: [
        event("siraman", "Siraman", "2027-06-11T15:00:00+07:00", null),
        akad,
        resepsi,
        event("unduh", "Ngunduh Mantu", "2027-06-19T10:00:00+08:00", "2027-06-19T13:00:00+08:00", {
          timezone: "Asia/Makassar",
          venueName: "Gedung Mulo",
          address: "Jalan Jenderal Sudirman 23, Makassar",
        }),
        event("syukuran", "Syukuran Keluarga", "2027-06-26T17:00:00+09:00", null, {
          timezone: "Asia/Jayapura",
          venueName: "Rumah Keluarga Pramudya",
          address: "Jalan Percetakan 8, Jayapura",
        }),
      ],
      photos: { cover: lengkapInvitation.photos.cover, gallery: gallery(30) },
    },
    guest: { name: "Dewi", maxPax: 4 },
    responses: {
      rsvp: { status: "attending", pax: 2 },
      wish: { message: "Bahagia selalu untuk kalian berdua!" },
      wishes: Array.from({ length: 24 }, (_, i) => ({ ...wishes[i % 2], id: `w${i}` })),
    },
  },
};

export function getFixture(name: string): Fixture | undefined {
  return Object.hasOwn(fixtures, name) ? fixtures[name as FixtureName] : undefined;
}
