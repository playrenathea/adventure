// Approved Q&A bank; content is UI-only, never sent to the game resolver.
const knowledgeBank = {
  "topics": {
    "M01": {
      "q": "Apa tujuan perjalanan kami?",
      "blocks": [
        {
          "type": "p",
          "text": "Hentikan naga di sarangnya sebelum Time mencapai 15. Jika naga datang ke desa, petualangan berakhir."
        },
        {
          "type": "p",
          "text": "**Rute:** Desa → Hutan → Sungai → Gunung → Sarang naga."
        },
        {
          "type": "p",
          "text": "Hutan saja sudah berbahaya."
        }
      ]
    },
    "M02": {
      "q": "Bagaimana Time berjalan?",
      "blocks": [
        {
          "type": "p",
          "text": "Time menunjukkan waktu yang sudah digunakan."
        },
        {
          "type": "terms",
          "items": [
            "[[time|Time]] — kebanyakan aktivitas menambah 1 Time.",
            "[[rush|RUSH]] — tidak menambah Time."
          ]
        },
        {
          "type": "p",
          "text": "Jika Time mencapai 15, aktivitas yang dipilih tidak terlaksana dan petualangan berakhir."
        }
      ]
    },
    "M03": {
      "q": "Apa yang perlu kami siapkan?",
      "blocks": [
        {
          "type": "p",
          "text": "Cari anggota dan kumpulkan bekal selagi masih di desa. Jangan habiskan waktu untuk persiapan sempurna."
        }
      ]
    },
    "M04": {
      "q": "Bagaimana membaca pilihan aktivitas?",
      "blocks": [
        {
          "type": "p",
          "text": "Buka aktivitas untuk melihat hasil, biaya, syarat, dan kemungkinan gagal."
        },
        {
          "type": "list",
          "items": [
            "**Syarat:** wajib dipenuhi.",
            "**Reward:** hasil aktivitas.",
            "**Additional Reward:** hasil tambahan jika syaratnya terpenuhi.",
            "**Optional Reward:** hasil tambahan yang boleh dipilih."
          ]
        },
        {
          "type": "p",
          "text": "Ikon merangkum jenis hasil, biaya, atau risiko."
        }
      ]
    },
    "M05": {
      "q": "Bagaimana menemukan tempat di desa?",
      "blocks": [
        {
          "type": "p",
          "text": "Pilih jalur dengan bantuan peta. Perhatikan arah panah; tidak semua jalur bisa dilewati kembali."
        }
      ],
      "map": "village.svg"
    },
    "M06": {
      "q": "Bagaimana menemukan jalan menuju sungai?",
      "blocks": [
        {
          "type": "p",
          "text": "Kalian harus menembus hutan. Dari desa, jalur biasa melewati Persimpangan. Pemandu di Gerbang Desa menawarkan jalan lain, tetapi belum tentu aman."
        }
      ],
      "map": "forest.svg"
    },
    "M07": {
      "q": "Apakah kami bisa merekrut siapa saja?",
      "blocks": [
        {
          "type": "p",
          "text": "Tidak. Dari sembilan Class pilihan kalian, tiga menjadi relawan awal dan enam menjadi kandidat rekrutmen. Kalian hanya bisa merekrut kandidat yang memenuhi syarat aktivitas."
        },
        {
          "type": "p",
          "text": "Cek Party untuk anggota sekarang, dan Seluruh Kartu untuk kandidat atau anggota yang sudah keluar."
        }
      ]
    },
    "M08": {
      "q": "Bagaimana membaca kartu?",
      "blocks": [
        {
          "type": "list",
          "items": [
            "**Class:** jenis karakter.",
            "**Role:** keahlian karakter.",
            "**Raw Power:** kekuatan dasar.",
            "**Skill:** kemampuan yang mengikuti teks kartu."
          ]
        },
        {
          "type": "p",
          "text": "Role dan Skill bisa membuka kesempatan di luar Battle. Raw Power dan Skill juga berpengaruh saat bertarung."
        }
      ]
    },
    "M09": {
      "q": "Di mana kami bisa mencari anggota?",
      "blocks": [
        {
          "type": "table",
          "headers": [
            "Lokasi",
            "Kandidat"
          ],
          "rows": [
            [
              "Kedai",
              "Petualang"
            ],
            [
              "Kuil / Toko Ramuan",
              "Magic, Support"
            ],
            [
              "Ladang",
              "Melee, Raw Power tinggi"
            ],
            [
              "Pondok Pemburu",
              "Agility, Ranged"
            ],
            [
              "Arena Latihan",
              "Petarung"
            ],
            [
              "Gerbang Desa",
              "Tank, Protect"
            ]
          ]
        },
        {
          "type": "p",
          "text": "Balai Desa dan Pasar juga punya kesempatan perekrutan dengan syarat tertentu."
        },
        {
          "type": "p",
          "text": "Kandidat tetap harus tersedia."
        }
      ]
    },
    "M10": {
      "q": "Lebih baik rombongan besar atau kecil?",
      "blocks": [
        {
          "type": "p",
          "text": "Rombongan besar memberi lebih banyak pilihan anggota saat Battle dan aktivitas. Namun jalan sempit dapat membatasi jumlah anggota dan biaya perjalanan tertentu dihitung per orang."
        },
        {
          "type": "p",
          "text": "Utamakan komposisi yang sesuai dengan tantangan. Bukan jumlah saja."
        }
      ]
    },
    "M11": {
      "q": "Kapan Gold diperlukan?",
      "blocks": [
        {
          "type": "p",
          "text": "[[gold|Gold]] berguna untuk merekrut, membeli bekal, bertransaksi, dan membayar perjalanan. Jangan habiskan semuanya di desa."
        },
        {
          "type": "p",
          "text": "Kalian dapat memperoleh Gold di Ladang, Kedai, atau Pasar."
        }
      ]
    },
    "M12": {
      "q": "Kapan Information berguna?",
      "blocks": [
        {
          "type": "p",
          "text": "[[information|Information]] dapat membuka pilihan tertentu, dipakai untuk rekrutmen atau transaksi, dan mempercepat perjalanan."
        },
        {
          "type": "p",
          "text": "Cara menggunakan informasi sering kali lebih penting daripada cara mendapatkannya."
        },
        {
          "type": "p",
          "text": "Kuil, Kedai, dan Pondok Pemburu adalah sumber Information."
        }
      ]
    },
    "M13": {
      "q": "Kapan sebaiknya kami menggunakan Potion?",
      "blocks": [
        {
          "type": "p",
          "text": "Gunakan Potion ketika efeknya dapat mengubah hasil Battle. Satu Potion memberi satu efek pada satu kartu yang diizinkan, termasuk kartu lawan."
        },
        {
          "type": "terms",
          "items": [
            "[[protect|Protect]]: melindungi dari Silence.",
            "[[silence|Silence]]: umumnya menonaktifkan Powerup."
          ]
        },
        {
          "type": "p",
          "text": "Efek yang tersedia bergantung pada Deeds. Potion juga berguna dalam beberapa aktivitas di luar Battle."
        }
      ]
    },
    "M14": {
      "q": "Seberapa besar pengaruh Weapon?",
      "blocks": [
        {
          "type": "p",
          "text": "Setiap [[weapon|Weapon]] otomatis menambahkan **3 Power** pada Total Power rombongan saat Battle. Misalnya, 2 Weapon memberi tambahan 6 Power."
        },
        {
          "type": "p",
          "text": "Weapon tidak habis saat Battle, tetapi dapat hilang dalam perjalanan."
        },
        {
          "type": "p",
          "text": "Beli atau peroleh di Bengkel Senjata dan Pasar."
        }
      ]
    },
    "M15": {
      "q": "Bagaimana memperbesar peluang menang?",
      "blocks": [
        {
          "type": "p",
          "text": "Pihak dengan Total Power tertinggi menang. Jika sama, seri."
        },
        {
          "type": "list",
          "items": [
            "Pilih 1–3 anggota dengan kombinasi Skill yang sesuai.",
            "Perhatikan Skill lawan, bukan hanya Raw Power.",
            "Manfaatkan [[weapon|Weapon]] dan [[potion|Potion]]."
          ]
        },
        {
          "type": "p",
          "text": "Jika peluang masih buruk, pertimbangkan pilihan selain Battle."
        }
      ]
    },
    "M16": {
      "q": "Apa bedanya Powerup, Protect, dan Silence?",
      "blocks": [
        {
          "type": "terms",
          "items": [
            "**Powerup:** menambah Power sesuai teks Skill.",
            "[[protect|Protect]]: melindungi kartu dari Silence.",
            "[[silence|Silence]]: umumnya menonaktifkan efek Powerup, bukan semua Skill."
          ]
        },
        {
          "type": "p",
          "text": "Law dan Passive tertentu dapat mengubah interaksi ini."
        }
      ]
    },
    "M17": {
      "q": "Bagaimana Law, Passive, dan Copy bekerja?",
      "blocks": [
        {
          "type": "terms",
          "items": [
            "**Law:** dapat mengubah aturan Battle sesuai teksnya.",
            "**Passive:** efek khusus, mengikuti teks kartu.",
            "**Copy:** menyalin Skill sesuai ketentuan pada kartu."
          ]
        },
        {
          "type": "p",
          "text": "Periksa teks Skill sebelum menentukan formasi atau target. Tidak semua efek bekerja dengan cara yang sama."
        }
      ]
    },
    "M18": {
      "q": "Apa pengaruh Good Deed dan Bad Deed?",
      "blocks": [
        {
          "type": "terms",
          "items": [
            "[[good|Good Deed]] menandakan perbuatan baik.",
            "[[bad|Bad Deed]] menandakan perbuatan buruk."
          ]
        },
        {
          "type": "p",
          "text": "Condong ke salah satunya membuka sekaligus menutup kesempatan tertentu."
        },
        {
          "type": "p",
          "text": "Baik dan buruk tidak selalu berarti benar dan salah."
        },
        {
          "type": "heading",
          "text": "Pengaruh terhadap Potion"
        },
        {
          "type": "table",
          "headers": [
            "Deeds",
            "Efek tersedia"
          ],
          "rows": [
            [
              "Good saja",
              "[[protect|Protect]]"
            ],
            [
              "Bad saja",
              "[[silence|Silence]]"
            ],
            [
              "Keduanya atau tidak keduanya",
              "Protect & Silence"
            ]
          ]
        }
      ]
    },
    "M19": {
      "q": "Apa yang bisa kami lakukan jika lawan terlalu kuat?",
      "blocks": [
        {
          "type": "p",
          "text": "Jangan memaksakan Battle. Lihat alternatif yang tersedia: pembayaran, negosiasi, penggunaan bekal, atau jalan lain."
        },
        {
          "type": "p",
          "text": "Tidak semua bahaya harus dihadapi dengan bertarung."
        }
      ]
    },
    "M20": {
      "q": "Bagaimana mengenali aktivitas berbahaya?",
      "blocks": [
        {
          "type": "terms",
          "items": [
            "[[dice|Dadu]]: hasilnya tidak pasti.",
            "[[loss|Kehilangan anggota]]: dapat membuat anggota keluar dari rombongan.",
            "[[terminal|Tengkorak]]: ada risiko Game Over."
          ]
        },
        {
          "type": "p",
          "text": "Buka rincian aktivitas untuk memahami kapan risiko tersebut terjadi."
        }
      ]
    },
    "M21": {
      "q": "Bagaimana kami membaca peluang dadu?",
      "blocks": [
        {
          "type": "p",
          "text": "Dadu menghasilkan angka 1–6. Perhatikan angka yang menghasilkan keberhasilan dan kegagalan di rincian aktivitas sebelum mengambil keputusan."
        },
        {
          "type": "p",
          "text": "Jangan samakan semua tantangan dadu; konsekuensinya berbeda."
        }
      ]
    },
    "M22": {
      "q": "Apa risiko mencuri?",
      "blocks": [
        {
          "type": "p",
          "text": "Tertangkap mengakhiri petualangan, bahkan pada percobaan pertama. Risiko bertambah setiap kali mencuri uang maupun senjata."
        },
        {
          "type": "p",
          "text": "Lihat hasil dadu yang berbahaya pada rincian aktivitas."
        }
      ]
    },
    "M23": {
      "q": "Sampai kapan kami bisa Latih Tanding?",
      "blocks": [
        {
          "type": "p",
          "text": "Latih Tanding tersedia sampai Time 4. Kalah dalam latihan tidak mengakhiri petualangan, tetapi latihan tetap menggunakan waktu."
        }
      ]
    },
    "M24": {
      "q": "Apa yang membuat Ramuan Spesial berbeda?",
      "blocks": [
        {
          "type": "p",
          "text": "Pilih satu dari lima Skill Law, Passive atau Copy yang ditawarkan."
        },
        {
          "type": "p",
          "text": "Ramuan Spesial dapat digunakan sekali saat Battle pada satu kartu sendiri atau lawan yang belum memiliki Skill tersebut."
        },
        {
          "type": "price",
          "value": "7 [[gold|Gold]]"
        },
        {
          "type": "heading",
          "text": "Gratis jika:"
        },
        {
          "type": "list",
          "items": [
            "Party memiliki Magic dan Support.",
            "Sudah berhasil melakukan aktivitas lain yang memenuhi syarat di Toko Ramuan."
          ]
        },
        {
          "type": "p",
          "text": "Jatah satu Ramuan Spesial per petualangan."
        }
      ]
    },
    "M25": {
      "q": "Apa yang membuat Senjata Spesial berbeda?",
      "blocks": [
        {
          "type": "p",
          "text": "Pilih satu dari sembilan Skill Powerup, Silence atau Protect."
        },
        {
          "type": "p",
          "text": "Pasang kepada satu anggota Party; Skill melekat selama ia masih bersama kalian. Tidak memberi bonus +3 seperti Weapon biasa."
        },
        {
          "type": "price",
          "value": "6 [[gold|Gold]]"
        },
        {
          "type": "heading",
          "text": "Gratis jika:"
        },
        {
          "type": "list",
          "items": [
            "Party punya Melee, Tank, Agility.",
            "Sudah berhasil melakukan aktivitas lain yang memenuhi syarat di Bengkel Senjata."
          ]
        },
        {
          "type": "p",
          "text": "Jatah satu Senjata Spesial per petualangan."
        }
      ]
    },
    "M26": {
      "q": "Apakah kami punya kesempatan setelah kalah?",
      "blocks": [
        {
          "type": "p",
          "text": "Jika ditawarkan, Menolak Tumbang memungkinkan kalian mencoba Battle yang sama sekali lagi dengan biaya 1 Time."
        },
        {
          "type": "list",
          "items": [
            "Potion dan Ramuan Spesial yang telah digunakan tidak kembali.",
            "Setelah menerima, kalian harus menyelesaikan Battle ulang.",
            "Kalah lagi berarti [[terminal|Game Over]]."
          ]
        }
      ]
    },
    "M27": {
      "q": "Apa yang terjadi jika kami memutar takdir?",
      "blocks": [
        {
          "type": "p",
          "text": "Kalian kembali ke sebuah titik perjalanan sebelumnya."
        },
        {
          "type": "warning",
          "text": "Progres setelah titik itu hilang. Kalian tidak bisa kembali ke timeline tersebut."
        },
        {
          "type": "list",
          "items": [
            "Hanya sekali dalam satu petualangan.",
            "Memperoleh [[good|Good Deed]] dan [[bad|Bad Deed]] sekaligus.",
            "Ingatan tetap tersimpan."
          ]
        }
      ]
    },
    "M28": {
      "q": "Apakah bertanya menghabiskan waktu?",
      "blocks": [
        {
          "type": "p",
          "text": "Tidak. Bertanya atau membaca Ingatan tidak menggunakan Time, tidak dihitung sebagai aktivitas, dan tidak memberi resource."
        },
        {
          "type": "p",
          "text": "Tekan [[bookmark|bookmark]] untuk menyimpan jawaban ke Catatan → Ingatan."
        }
      ]
    },
    "M29": {
      "q": "Apakah jalan pintas selalu dapat dilalui?",
      "blocks": [
        {
          "type": "p",
          "text": "Tidak. Beberapa jalan pintas hanya bisa dilalui rombongan dengan keahlian dan ukuran tertentu."
        },
        {
          "type": "p",
          "text": "Perhatikan syarat pada aktivitas."
        }
      ]
    },
    "M30": {
      "q": "Mengapa aktivitas terkunci?",
      "blocks": [
        {
          "type": "p",
          "text": "Aktivitas dengan gembok belum tersedia. Buka rinciannya untuk mengetahui syarat yang belum terpenuhi."
        },
        {
          "type": "p",
          "text": "Beberapa kesempatan juga punya batas waktu atau jumlah penggunaan."
        }
      ]
    }
  },
  "speakers": {
    "10": "Penjaga",
    "11": "Pemimpin Bandit",
    "14": "Penyihir",
    "01": "Kepala Desa",
    "02": "Penghuni Kuil",
    "03": "Pemilik Kedai",
    "04": "Pedagang",
    "05": "Tabib",
    "06": "Pandai Besi",
    "07": "Petani",
    "08": "Pemburu",
    "09": "Pelatih"
  },
  "variants": {
    "10": {
      "M03": [
        {
          "type": "p",
          "text": "Periksa komposisi Party, bekal, dan waktu tersisa."
        },
        {
          "type": "p",
          "text": "Jika masih ada yang kurang, putuskan apakah manfaatnya sepadan dengan waktu persiapan tambahan."
        }
      ]
    },
    "11": {
      "M11": [
        {
          "type": "p",
          "text": "**Tiga [[gold|Gold]] untuk setiap orang.** Mereka yang tidak kalian bayarkan akan ditinggalkan."
        }
      ],
      "M19": [
        {
          "type": "p",
          "text": "Kalian bisa membayar untuk lewat, atau kembali ke desa. Kalau mau melawan, itu pilihan kalian."
        }
      ]
    },
    "14": {
      "M19": [
        {
          "type": "p",
          "text": "Aku bersedia berunding dengan rombongan yang memenuhi syaratku."
        }
      ]
    },
    "01": {
      "M03": [
        {
          "type": "p",
          "text": "Cari anggota seperjalanan dan kumpulkan bekal selagi masih di desa."
        },
        {
          "type": "p",
          "text": "Sisakan waktu untuk hutan, sungai, dan pegunungan."
        }
      ]
    },
    "03": {
      "M03": [
        {
          "type": "p",
          "text": "Pastikan anggota memiliki keahlian yang beragam."
        },
        {
          "type": "p",
          "text": "Weapon membantu dalam Battle dan Potion memberi pilihan tambahan."
        }
      ]
    },
    "04": {
      "M14": [
        {
          "type": "p",
          "text": "Setiap [[weapon|Weapon]] otomatis menambahkan **3 Power** pada Total Power rombongan saat Battle. Misalnya, 2 Weapon memberi tambahan 6 Power."
        },
        {
          "type": "p",
          "text": "Weapon tidak habis saat Battle, tetapi dapat hilang dalam perjalanan."
        }
      ]
    },
    "05": {
      "M16": [
        {
          "type": "terms",
          "items": [
            "[[protect|Protect]]: melindungi kartu dari Silence.",
            "[[silence|Silence]]: umumnya menonaktifkan efek Powerup, bukan semua Skill."
          ]
        },
        {
          "type": "p",
          "text": "Powerup menambah Power sesuai teks Skill. Law dan Passive tertentu dapat mengubah interaksi ini."
        }
      ],
      "M18": [
        {
          "type": "p",
          "text": "Efek Potion bergantung pada Deeds yang kalian miliki."
        },
        {
          "type": "table",
          "headers": [
            "Deeds",
            "Efek tersedia"
          ],
          "rows": [
            [
              "Good saja",
              "[[protect|Protect]]"
            ],
            [
              "Bad saja",
              "[[silence|Silence]]"
            ],
            [
              "Keduanya atau tidak keduanya",
              "Protect & Silence"
            ]
          ]
        }
      ]
    },
    "06": {
      "M15": [
        {
          "type": "p",
          "text": "Weapon menambah kekuatan, namun kombinasi Skill dan pilihan anggota juga menentukan hasil Battle."
        }
      ]
    },
    "07": {
      "M11": [
        {
          "type": "p",
          "text": "Bantu kami mengolah ladang untuk mendapat Gold."
        },
        {
          "type": "p",
          "text": "Anggota dengan Melee, Raw Power 3 ke atas, atau Powerup dapat membantu mendapat imbalan tambahan."
        }
      ],
      "M09": [
        {
          "type": "p",
          "text": "Jika rombongan kalian belum punya Melee atau anggota dengan Raw Power 3 ke atas, tanyakan kepada peternak. Ia mungkin bersedia ikut."
        }
      ]
    },
    "08": {
      "M19": [
        {
          "type": "p",
          "text": "Jangan memaksakan pertarungan."
        },
        {
          "type": "p",
          "text": "Pertimbangkan jalan lain atau bekal jika tersedia."
        }
      ]
    },
    "09": {
      "M26": [
        {
          "type": "p",
          "text": "Kalah saat Latih Tanding tidak mengakhiri petualangan."
        },
        {
          "type": "p",
          "text": "Jika ditawarkan, Menolak Tumbang memungkinkan kalian mencoba Battle yang sama sekali lagi dengan biaya 1 Time."
        },
        {
          "type": "list",
          "items": [
            "Potion dan Ramuan Spesial yang telah digunakan tidak kembali.",
            "Setelah menerima, kalian harus menyelesaikan Battle ulang.",
            "Kalah lagi berarti [[terminal|Game Over]]."
          ]
        }
      ]
    }
  },
  "groups": {
    "10": [
      {
        "title": "Persiapan berangkat",
        "ids": [
          "M03",
          "M01",
          "M02"
        ]
      },
      {
        "title": "Jalur",
        "ids": [
          "M06",
          "M10"
        ]
      },
      {
        "title": "Risiko",
        "ids": [
          "M20",
          "M26"
        ]
      }
    ],
    "11": [
      {
        "title": "",
        "ids": [
          "M11",
          "M19"
        ]
      }
    ],
    "14": [
      {
        "title": "",
        "ids": [
          "M19",
          "M18",
          "M17",
          "M27"
        ]
      }
    ],
    "01": [
      {
        "title": "Tujuan",
        "ids": [
          "M01",
          "M02"
        ]
      },
      {
        "title": "Persiapan",
        "ids": [
          "M03",
          "M07",
          "M05"
        ]
      },
      {
        "title": "Panduan",
        "ids": [
          "M04",
          "M28"
        ]
      }
    ],
    "02": [
      {
        "title": "Perbuatan dan takdir",
        "ids": [
          "M18",
          "M27"
        ]
      },
      {
        "title": "Pengetahuan",
        "ids": [
          "M17",
          "M12"
        ]
      }
    ],
    "03": [
      {
        "title": "Rombongan dan persiapan",
        "ids": [
          "M09",
          "M07",
          "M03"
        ]
      },
      {
        "title": "Perbekalan",
        "ids": [
          "M11",
          "M12"
        ]
      },
      {
        "title": "Dadu",
        "ids": [
          "M21"
        ]
      }
    ],
    "04": [
      {
        "title": "Transaksi",
        "ids": [
          "M11",
          "M14"
        ]
      },
      {
        "title": "Membaca kesempatan",
        "ids": [
          "M04",
          "M30"
        ]
      },
      {
        "title": "Risiko",
        "ids": [
          "M21",
          "M22"
        ]
      }
    ],
    "05": [
      {
        "title": "Ramuan",
        "ids": [
          "M13",
          "M18",
          "M24"
        ]
      },
      {
        "title": "Skill",
        "ids": [
          "M16",
          "M17"
        ]
      },
      {
        "title": "Jalan pintas",
        "ids": [
          "M29"
        ]
      }
    ],
    "06": [
      {
        "title": "Senjata",
        "ids": [
          "M14",
          "M25",
          "M15"
        ]
      },
      {
        "title": "Kesempatan",
        "ids": [
          "M30",
          "M22"
        ]
      }
    ],
    "07": [
      {
        "title": "",
        "ids": [
          "M11",
          "M09"
        ]
      }
    ],
    "08": [
      {
        "title": "Jalur",
        "ids": [
          "M06",
          "M05",
          "M29"
        ]
      },
      {
        "title": "Rombongan dan bahaya",
        "ids": [
          "M10",
          "M19",
          "M20"
        ]
      },
      {
        "title": "Information",
        "ids": [
          "M12"
        ]
      }
    ],
    "09": [
      {
        "title": "Kesempatan lokal",
        "ids": [
          "M23"
        ]
      },
      {
        "title": "Battle",
        "ids": [
          "M15",
          "M08",
          "M16",
          "M17"
        ]
      },
      {
        "title": "Bekal dan kegagalan",
        "ids": [
          "M14",
          "M13",
          "M26"
        ]
      }
    ]
  },
  "questions": {
    "10": {
      "M03": "Apakah kami sudah siap meninggalkan desa?"
    },
    "11": {
      "M11": "Berapa bayaran untuk lewat?",
      "M19": "Haruskah kami melawan kalian?"
    },
    "14": {
      "M19": "Bisakah kami lewat tanpa bertarung?"
    },
    "03": {
      "M03": "Apa bekal yang perlu kami cari?"
    },
    "05": {
      "M16": "Apa bedanya Protect dan Silence?",
      "M18": "Mengapa efek Potion kami terbatas?"
    },
    "06": {
      "M15": "Apakah Weapon saja cukup?"
    },
    "07": {
      "M11": "Bagaimana mendapat Gold di sini?",
      "M09": "Siapa yang bisa kami ajak dari ladang?"
    },
    "08": {
      "M19": "Bagaimana menghadapi bahaya di hutan?"
    }
  },
  "referrals": {
    "01": {
      "M03": [
        [
          "03",
          "Mencari anggota tambahan."
        ],
        [
          "09",
          "Memahami cara bertarung."
        ],
        [
          "08",
          "Memahami jalur dan bahaya hutan."
        ]
      ],
      "M05": [
        [
          "08",
          "Peta hutan."
        ]
      ]
    },
    "03": {
      "M03": [
        [
          "06",
          "Mendapatkan Weapon."
        ],
        [
          "05",
          "Mendapatkan Potion."
        ]
      ]
    },
    "04": {
      "M14": [
        [
          "06",
          "Memahami Weapon dan Senjata Spesial."
        ]
      ]
    },
    "06": {
      "M15": [
        [
          "09",
          "Memahami cara bertarung."
        ]
      ]
    },
    "07": {
      "M09": [
        [
          "03",
          "Mencari petualang lain."
        ]
      ]
    },
    "08": {
      "M19": [
        [
          "05",
          "Memahami penggunaan Potion."
        ]
      ]
    }
  },
  "questionIcons": {
    "M02": {
      "Time": "time"
    },
    "M11": {
      "Gold": "gold"
    },
    "M12": {
      "Information": "information"
    },
    "M13": {
      "Potion": "potion"
    },
    "M14": {
      "Weapon": "weapon"
    },
    "M16": {
      "Protect": "protect",
      "Silence": "silence"
    },
    "M18": {
      "Good Deed": "good",
      "Bad Deed": "bad"
    },
    "M21": {
      "dadu": "dice"
    },
    "M23": {
      "Latih Tanding": "battle"
    }
  }
};
knowledgeBank.placements=Object.fromEntries(Object.entries(knowledgeBank.groups).map(([loc,groups])=>[loc,groups.flatMap(group=>group.ids)]));
