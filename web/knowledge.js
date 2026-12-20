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
          "text": "Perpindahan biasa setelah beraktivitas di lokasi tersebut tidak menambah Time. Jika belum beraktivitas, beberapa jalur menawarkan RUSH dengan biaya 1 [[information|Information]]. Ada juga jalur dengan biaya Time tetap."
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
    },
    "M31": {
      "q": "Apa yang kalian dengar tentang hutan?",
      "blocks": [
        {
          "type": "p",
          "text": "Banyak pengelana melewati hutan untuk menuju pegunungan. Belakangan, beberapa dari mereka pulang tanpa barang bawaan. Ada juga yang tidak kembali sama sekali."
        },
        {
          "type": "p",
          "text": "Kalau ingin mengetahui jalan-jalan di sana, lebih baik tanyakan kepada para pemburu. Mereka lebih sering masuk hutan daripada kami."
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
      ],
      "M01": [
        {
          "type": "p",
          "text": "Tinggalkan desa melalui gerbang, lewati hutan, seberangi sungai, lalu lintasi pegunungan untuk mencapai sarang Naga."
        },
        {
          "type": "p",
          "text": "Kalian harus menghentikan Naga sebelum ia kembali ke desa."
        },
        {
          "type": "p",
          "text": "Sebelum [[time|Time]] mencapai 15."
        }
      ]
    },
    "11": {
      "M11": [
        {
          "type": "p",
          "text": "Tiga [[gold|Gold]] untuk setiap orang. Mereka yang tidak kalian bayarkan akan ditinggalkan."
        }
      ],
      "M19": [
        {
          "type": "p",
          "text": "Bayar, lalu kalian boleh lewat. Kalau tidak mau membayar, silakan kembali ke desa. Kalau ingin melawan, coba saja."
        }
      ]
    },
    "14": {
      "M19": [
        {
          "type": "p",
          "text": "Aku tidak mencari pertarungan. Ada pengetahuan dan bahan-bahan yang sulit kudapatkan sendiri di tengah hutan ini."
        },
        {
          "type": "p",
          "text": "Mungkin kalian membawa sesuatu yang berguna bagiku. Itu pun kalau aku bisa mempercayai kalian."
        }
      ]
    },
    "01": {
      "M03": [
        {
          "type": "p",
          "text": "Carilah teman seperjalanan dengan kemampuan yang beragam. Tidak semua rintangan dapat kalian atasi dengan bertarung."
        },
        {
          "type": "p",
          "text": "Manfaatkan apa yang tersedia di desa ini, tetapi jangan terlalu lama mempersiapkan diri."
        }
      ],
      "M01": [
        {
          "type": "p",
          "text": "Tinggalkan desa melalui gerbang, lewati hutan, seberangi sungai, lalu lintasi pegunungan untuk mencapai sarang Naga."
        },
        {
          "type": "p",
          "text": "Kalian harus menghentikan Naga sebelum ia kembali ke desa."
        },
        {
          "type": "p",
          "text": "Sebelum [[time|Time]] mencapai 15."
        }
      ],
      "M28": [
        {
          "type": "p",
          "text": "Bertanya atau membaca Ingatan tidak menggunakan Time, tidak dihitung sebagai aktivitas, dan tidak memberi resource."
        },
        {
          "type": "p",
          "text": "Tekan [[bookmark|bookmark]] untuk menyimpan jawaban ke Catatan → Ingatan."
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
      ],
      "M09": [
        {
          "type": "p",
          "text": "Kalian tidak harus mencari semuanya di kedai ini. Banyak orang di desa memiliki keahlian yang berbeda."
        },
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
              "Melee, Raw Power 3 ke atas"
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
          "text": "Balai Desa dan Pasar juga memiliki kesempatan perekrutan dengan syarat tertentu."
        },
        {
          "type": "p",
          "text": "Kandidat tetap harus tersedia."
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
      ],
      "M11": [
        {
          "type": "p",
          "text": "Kalian akan membutuhkan [[gold|Gold]] untuk membeli bekal, merekrut anggota, dan membayar perjalanan. Sisakan sebagian untuk perjalanan nanti."
        },
        {
          "type": "p",
          "text": "Kalian dapat memperoleh Gold di Ladang, Kedai, atau Pasar."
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
      ],
      "M13": [
        {
          "type": "p",
          "text": "Ramuan tidak hanya berguna saat bertarung. Ada kalanya kalian membutuhkannya untuk menghindari bahaya."
        },
        {
          "type": "p",
          "text": "Dalam Battle, satu [[potion|Potion]] memberikan satu efek kepada satu kartu yang dapat menerimanya, baik kartu sendiri maupun lawan."
        },
        {
          "type": "terms",
          "items": [
            "[[protect|Protect]] — Melindungi kartu dari Silence.",
            "[[silence|Silence]] — Umumnya menonaktifkan Powerup."
          ]
        },
        {
          "type": "p",
          "text": "Efek yang tersedia bergantung pada Deeds kalian."
        }
      ]
    },
    "06": {
      "M15": [
        {
          "type": "p",
          "text": "Weapon menambah kekuatan, namun kombinasi Skill dan pilihan anggota juga menentukan hasil Battle."
        }
      ],
      "M14": [
        {
          "type": "p",
          "text": "Setiap [[weapon|Weapon]] memberi tambahan 3 Power pada rombongan kalian saat Battle."
        },
        {
          "type": "weapon-examples",
          "counts": [
            1,
            2,
            3
          ]
        },
        {
          "type": "p",
          "text": "Weapon tidak habis saat Battle, tetapi dapat hilang dalam perjalanan."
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
      ],
      "M10": [
        {
          "type": "p",
          "text": "Semakin beragam kemampuan anggota rombongan, semakin banyak rintangan yang bisa kalian atasi."
        },
        {
          "type": "p",
          "text": "Rombongan kecil lebih leluasa bergerak. Rombongan besar memiliki lebih banyak pilihan, tetapi tidak semua jalan cocok dilalui banyak orang. Bekal dan biaya perjalanan pun perlu dipertimbangkan."
        }
      ],
      "M12": [
        {
          "type": "p",
          "text": "Peta saja tidak selalu cukup. Jalan dapat berubah, dan petunjuk yang kalian peroleh selama perjalanan mungkin membantu menemukan jalan lain."
        },
        {
          "type": "p",
          "text": "[[information|Information]] dapat berguna untuk:"
        },
        {
          "type": "list",
          "items": [
            "Menemukan atau membuka jalur tertentu.",
            "Mempercepat perjalanan dengan [[rush|RUSH]].",
            "Berbagi pengetahuan dalam perundingan dan transaksi."
          ]
        },
        {
          "type": "p",
          "text": "Kuil, Kedai, dan Pondok Pemburu adalah sumber Information."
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
          "text": "Dalam pertarungan yang berbahaya, jika ditawarkan, Menolak Tumbang memungkinkan kalian mencoba Battle yang sama sekali lagi dengan biaya 1 Time."
        },
        {
          "type": "list",
          "items": [
            "Potion dan Ramuan Spesial yang telah digunakan tidak kembali.",
            "Setelah menerima, kalian harus menyelesaikan Battle ulang.",
            "Kalah lagi berarti [[terminal|Game Over]]."
          ]
        }
      ],
      "M08": [
        {
          "type": "p",
          "text": "Jangan hanya menilai seseorang dari kekuatannya. Kenali juga keahlian dan kemampuannya."
        },
        {
          "type": "table",
          "headers": [
            "Keyword",
            "Makna"
          ],
          "rows": [
            [
              "Class",
              "Jenis karakter."
            ],
            [
              "Role",
              "Keahlian karakter."
            ],
            [
              "Raw Power",
              "Kekuatan dasar."
            ],
            [
              "Skill",
              "Kemampuan yang mengikuti teks kartu."
            ]
          ]
        },
        {
          "type": "p",
          "text": "Role dan Skill dapat membuka berbagai kesempatan di luar Battle. Raw Power dan Skill juga berpengaruh saat bertarung."
        }
      ]
    },
    "02": {
      "M18": [
        {
          "type": "p",
          "text": "Perbuatan kalian akan membuka beberapa kesempatan, tetapi mungkin juga menutup kesempatan lainnya."
        },
        {
          "type": "terms",
          "items": [
            "[[good|Good Deed]] — perbuatan baik.",
            "[[bad|Bad Deed]] — perbuatan buruk."
          ]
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
          "M19",
          "M11"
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
        "title": "Pengelana dan petualang",
        "ids": [
          "M09",
          "M07",
          "M31"
        ]
      },
      {
        "title": "Bekal perjalanan",
        "ids": [
          "M03",
          "M11",
          "M12"
        ]
      },
      {
        "title": "",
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
        "title": "Rombongan dan perjalanan",
        "ids": [
          "M10",
          "M19"
        ]
      },
      {
        "title": "Jalur dan pengetahuan",
        "ids": [
          "M06",
          "M29",
          "M05",
          "M12"
        ]
      },
      {
        "title": "",
        "ids": [
          "M20"
        ]
      }
    ],
    "09": [
      {
        "title": "Mengenali kemampuan",
        "ids": [
          "M08",
          "M16",
          "M17"
        ]
      },
      {
        "title": "Pertarungan",
        "ids": [
          "M15",
          "M14",
          "M13"
        ]
      },
      {
        "title": "Latihan dan pengalaman",
        "ids": [
          "M23",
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
      "M19": "Bagaimana menghadapi bahaya di hutan?",
      "M10": "Seperti apa rombongan yang baik untuk bepergian?"
    },
    "01": {
      "M01": "Ke mana kami harus pergi?",
      "M02": "Berapa banyak waktu yang kami miliki?",
      "M28": "Bagaimana mengingat jawaban yang penting?"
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

Object.assign(knowledgeBank.topics,{
 R01:{q:"Bagaimana kita menyeberang?",blocks:[{type:"p",text:"Beberapa dari kita mampu menyeberang sendiri. Yang lain bisa membantu dari tepian. Kita harus memanfaatkan kemampuan masing-masing."},{type:"table",headers:["Role","Kemampuan"],rows:[["Tank","Menyeberang sendiri atau membantu; tidak bisa dibantu"],["Melee / Agility","Menyeberang sendiri"],["Magic","Menyeberang sendiri atau membantu, 1 Potion per Action"],["Support","Membantu anggota lain"],["Ranged","Pasif"]]}, {type:"p",text:"Double Role menggabungkan kemampuan; larangan Tank tetap berlaku. Gunakan biaya termurah untuk aksi yang sah. Membantu hanya menyeberangkan target, termasuk jika penolong sudah di seberang."}]},
 R02:{q:"Bagaimana jika tenaga kita habis?",blocks:[{type:"p",text:"Setiap anggota memiliki 1 Action. Potion dapat membantu memulihkan tenaga untuk mencoba lagi. Refresh menggunakan 1 Potion di luar biaya Action. Ketuk ikon Potion untuk menyiapkan Refresh, lalu pilih Seberang atau Bantu. Ketuk lagi untuk membatalkannya. Undo mengembalikan keputusan terakhir beserta biayanya sebelum commit. Action dan bekal yang telah digunakan tidak kembali setelah penyeberangan."}]},
 R03:{q:"Apakah ada jalan lain?",blocks:[{type:"p",text:"Mungkin ada bagian sungai yang lebih dangkal atau berarus lebih tenang. Dengan informasi yang cukup, kita bisa menemukannya."},{type:"terms",items:["Pure Ranged — 1 [[information|Information]]","Hybrid Ranged — 2 [[information|Information]]","Non-Ranged — 3 [[information|Information]]"]},{type:"p",text:"Ketuk ikon Information, lalu Seberang. Ketuk Information lagi untuk membatalkan pilihan. Jalur ini tidak menggunakan Action, tetapi arus tetap bisa menyulitkan penyeberangan."}]},
 R04:{q:"Apakah semua orang harus menyeberang?",blocks:[{type:"p",text:"Tidak. Anggota yang tidak mencoba menyeberang tetap di tepian."},{type:"p",text:"Setiap anggota yang mencoba menyeberang melempar satu dadu. Hasil 1 berarti terseret arus, 2–6 berhasil. Anggota yang terseret dapat diselamatkan dengan sisa Action, Potion atau Information tanpa lemparan dadu lagi. Jika tidak terselamatkan, mereka hilang terseret arus. Minimal satu anggota perlu mencapai seberang. Seluruh penyeberangan dan perpindahan menggunakan 1 Time."}]}
});
knowledgeBank.speakers["15"]="Rombongan";
knowledgeBank.groups["15"]=[{title:"Penyeberangan",ids:["R01","R02","R03","R04"]}];
knowledgeBank.placements["15"]=["R01","R02","R03","R04"];


Object.assign(knowledgeBank.topics,{
 U01:{q:"Apa yang harus kita lakukan di sini?",blocks:[{type:"p",text:"Altar, prasasti, dan ketiga arwah tampaknya berkaitan dengan jalan keluar. Selesaikan satu aktivitas untuk membuka Jalan Utama. Dua aktivitas berbeda akan mengungkap Jalan Rahasia."}]},
 U02:{q:"Bisakah kita lewat tanpa melawan arwah?",blocks:[{type:"p",text:"Altar menerima 1 Potion dari rombongan yang punya Good Deed tanpa Bad Deed. Untuk memahami prasasti, rombongan perlu memiliki Magic, Support, Protect, dan Silence serta menggunakan 2 Information."}]},
 U03:{q:"Seberapa berbahaya ketiga arwah?",blocks:[{type:"p",text:"Ketiganya memiliki Raw Power 0, tetapi kemampuan mereka memberi Power besar. Perhatikan Passive dan Protect; Silence biasa tidak cukup. Seri atau kalah berarti Game Over tanpa Menolak Tumbang."}]}
});
knowledgeBank.speakers["19"]="Rombongan";
knowledgeBank.groups["19"]=[{title:"",ids:["U01","U02","U03"]}];
knowledgeBank.placements["19"]=["U01","U02","U03"];
