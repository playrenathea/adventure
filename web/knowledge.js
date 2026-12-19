// Approved Q&A bank; content is UI-only, never sent to the game resolver.
const knowledgeBank = {
  "topics": {
    "M01": {
      "q": "Apa yang harus kami lakukan?",
      "a": "Naga akan terbang ke desa ketika Time mencapai 15. Hentikan sebelum itu. Kalian harus melewati hutan, menyeberangi sungai, dan mendaki gunung menuju sarangnya. Bahkan pemburu berpengalaman belum tentu sanggup melewati hutan.",
      "locations": [
        "01",
        "10"
      ],
      "icons": [
        "time"
      ]
    },
    "M02": {
      "q": "Bagaimana waktu berjalan?",
      "a": "Time menunjukkan waktu perjalanan yang telah digunakan. Kebanyakan aktivitas menggunakan 1 Time. RUSH tidak menggunakan Time. Jika Time mencapai 15, petualangan berakhir sebelum aktivitas dijalankan.",
      "locations": [
        "01",
        "03",
        "10"
      ],
      "icons": [
        "time",
        "rush"
      ]
    },
    "M03": {
      "q": "Kapan sebaiknya kami berangkat?",
      "a": "Siapkan rombongan dan bekal selagi masih di desa. Jangan menunggu sampai semuanya sempurna. Sisakan waktu untuk melewati hutan, sungai, dan pegunungan.",
      "locations": [
        "03",
        "10"
      ],
      "icons": []
    },
    "M04": {
      "q": "Bagaimana membaca pilihan yang tersedia?",
      "a": "Syarat harus dipenuhi; biaya harus dibayar. Reward adalah hasil aktivitas. Additional Reward diberikan jika syarat tambahan terpenuhi; Optional Reward boleh dipilih. Simbol menunjukkan kemungkinan hasil atau risiko. Buka aktivitas untuk melihat rinciannya.",
      "locations": [
        "01",
        "04"
      ],
      "icons": [
        "lock",
        "check",
        "gold",
        "recruit",
        "dice",
        "terminal"
      ]
    },
    "M05": {
      "q": "Ke mana saja kami bisa pergi di desa?",
      "a": "Gunakan peta ini untuk merencanakan perjalanan di desa. Perhatikan arah panah dan jalur rahasia.",
      "locations": [
        "01",
        "08"
      ],
      "icons": [],
      "map": "village.svg"
    },
    "M06": {
      "q": "Bagaimana menemukan jalan menuju sungai?",
      "a": "Dari desa, kalian dapat memasuki hutan melalui Persimpangan atau menyewa pemandu dari Gerbang Desa. Peta menunjukkan jalan yang mungkin dilalui, bukan jaminan bahwa semuanya aman atau tersedia.",
      "locations": [
        "01",
        "08",
        "10"
      ],
      "icons": [],
      "map": "forest.svg"
    },
    "M07": {
      "q": "Siapa saja yang bisa bergabung?",
      "a": "Dari sembilan Class yang dipilih, tiga menjadi relawan awal dan enam menjadi kandidat rekrutmen. Party menunjukkan anggota saat ini; Seluruh Kartu menunjukkan anggota, kandidat, serta mereka yang sudah keluar.",
      "locations": [
        "01",
        "03",
        "07"
      ],
      "icons": [
        "party",
        "recruit",
        "lock",
        "check",
        "loss"
      ]
    },
    "M08": {
      "q": "Apa arti informasi pada kartu?",
      "a": "Class adalah jenis karakter. Role menunjukkan keahlian. Raw Power adalah kekuatan dasar, sedangkan Skill adalah kemampuan khusus. Keahlian yang beragam membuka lebih banyak kesempatan, sementara Raw Power dan Skill berpengaruh dalam Battle.",
      "locations": [
        "02",
        "07",
        "09"
      ],
      "icons": []
    },
    "M09": {
      "q": "Di mana kami bisa mencari anggota?",
      "a": "Kedai menawarkan petualang. Kuil dan Toko Ramuan cocok untuk mencari Magic atau Support; Ladang untuk Melee atau Raw Power tinggi; Pondok Pemburu untuk Agility atau Ranged; Arena Latihan untuk petarung; Gerbang Desa untuk Tank atau Protect. Balai Desa dan Pasar juga menawarkan rekrutmen dengan syarat.",
      "locations": [
        "03",
        "07"
      ],
      "icons": [
        "recruit"
      ]
    },
    "M10": {
      "q": "Apa yang perlu diperhatikan saat menambah anggota?",
      "a": "Lebih banyak anggota memberi lebih banyak pilihan dalam Battle dan aktivitas. Namun beberapa jalan tidak dapat dilalui rombongan besar, dan terkadang kalian harus membayar untuk setiap orang. Pertimbangkan komposisi, bukan hanya jumlah.",
      "locations": [
        "08",
        "10"
      ],
      "icons": [
        "party"
      ]
    },
    "M11": {
      "q": "Untuk apa Gold?",
      "a": "Gold digunakan untuk bertransaksi, merekrut, membeli bekal, dan membayar perjalanan. Kalian dapat memperoleh Gold di Ladang, Kedai, atau Pasar. Pertimbangkan kebutuhan selepas desa sebelum menghabiskannya.",
      "locations": [
        "03",
        "04",
        "07",
        "11"
      ],
      "icons": [
        "gold"
      ]
    },
    "M12": {
      "q": "Untuk apa Information?",
      "a": "Information dapat digunakan untuk merekrut, bertransaksi, membuka kesempatan, dan mempercepat perjalanan tertentu. Kalian bisa mendapatkannya di Kuil, Kedai, atau Pondok Pemburu. Cara menggunakan informasi sering kali lebih penting daripada cara mendapatkannya.",
      "locations": [
        "02",
        "03",
        "08"
      ],
      "icons": [
        "information"
      ]
    },
    "M13": {
      "q": "Untuk apa Potion?",
      "a": "Satu Potion dapat memberi Protect atau Silence kepada satu kartu, termasuk kartu lawan, jika efek dan target diizinkan. Potion juga berguna di luar Battle. Kalian bisa mendapatkannya di Toko Ramuan atau Pasar.",
      "locations": [
        "05",
        "09"
      ],
      "icons": [
        "potion",
        "protect",
        "silence"
      ]
    },
    "M14": {
      "q": "Untuk apa Weapon?",
      "a": "Setiap Weapon otomatis menambah 3 Power pada Total Power rombongan saat Battle. Weapon tidak habis digunakan, tetapi bisa hilang dalam perjalanan. Carilah di Bengkel Senjata atau Pasar.",
      "locations": [
        "04",
        "06",
        "09"
      ],
      "icons": [
        "weapon"
      ]
    },
    "M15": {
      "q": "Bagaimana memenangkan Battle?",
      "a": "Pilih 1–3 anggota untuk bertarung. Total Power tertinggi menang; jika sama, seri. Perhatikan kombinasi Skill kedua pihak. Weapon menambah kekuatan secara otomatis, sedangkan Potion bisa digunakan sebelum Battle.",
      "locations": [
        "06",
        "09"
      ],
      "icons": [
        "battle",
        "weapon",
        "potion"
      ]
    },
    "M16": {
      "q": "Apa kegunaan Powerup, Protect, dan Silence?",
      "a": "Powerup menambah Power. Protect melindungi kartu dari Silence. Silence umumnya menonaktifkan efek Powerup, bukan seluruh Skill. Law dan Passive tertentu dapat mengubah interaksi tersebut.",
      "locations": [
        "05",
        "06",
        "09"
      ],
      "icons": [
        "protect",
        "silence"
      ]
    },
    "M17": {
      "q": "Apa itu Law, Passive, dan Copy?",
      "a": "Law dapat mengubah aturan Battle. Passive memberikan efek khusus sesuai teksnya. Copy menyalin Skill sesuai ketentuan pada kartu.",
      "locations": [
        "02",
        "05",
        "14"
      ],
      "icons": []
    },
    "M18": {
      "q": "Apa arti Good Deed dan Bad Deed?",
      "a": "Good Deed menandakan perbuatan baik; Bad Deed perbuatan buruk. Condong ke salah satunya dapat membuka sekaligus menutup kesempatan lain. Baik dan buruk tidak selalu berarti keputusan yang benar atau salah. Good saja: Potion hanya Protect. Bad saja: hanya Silence. Keduanya atau tidak punya keduanya: kedua efek tersedia.",
      "locations": [
        "02",
        "05",
        "14"
      ],
      "icons": [
        "good",
        "bad",
        "potion",
        "protect",
        "silence"
      ]
    },
    "M19": {
      "q": "Apa yang bisa dilakukan jika lawan terlalu kuat?",
      "a": "Jangan memaksakan Battle. Pertimbangkan pembayaran, negosiasi, penggunaan bekal, atau jalan lain jika tersedia. Tidak semua bahaya harus dihadapi dengan bertarung.",
      "locations": [
        "08",
        "11",
        "14"
      ],
      "icons": [
        "battle"
      ]
    },
    "M20": {
      "q": "Apa akibat jika keputusan kami gagal?",
      "a": "Dadu menandakan hasil yang tidak pasti. Simbol kehilangan anggota dan Game Over menandakan risiko yang lebih serius. Beberapa kegagalan berakhir fatal. Periksa konsekuensi aktivitas sebelum mengambil keputusan.",
      "locations": [
        "08",
        "10"
      ],
      "icons": [
        "dice",
        "loss",
        "terminal"
      ]
    },
    "M21": {
      "q": "Bagaimana tantangan dadu bekerja?",
      "a": "Dadu menghasilkan angka 1–6. Periksa kemungkinan hasil yang ditampilkan pada aktivitas sebelum membayar atau melempar dadu.",
      "locations": [
        "03",
        "04"
      ],
      "icons": [
        "dice"
      ]
    },
    "M22": {
      "q": "Apa risiko mencuri?",
      "a": "Kalian bisa tertangkap bahkan pada percobaan mencuri pertama, dan itu mengakhiri petualangan. Risiko meningkat setiap kali mencuri, baik uang maupun senjata.",
      "locations": [
        "04",
        "06"
      ],
      "icons": [
        "dice",
        "terminal"
      ]
    },
    "M23": {
      "q": "Di mana kami bisa berlatih?",
      "a": "Latih Tanding tersedia di Arena Latihan sampai Time 4. Kalah tidak mengakhiri petualangan, tetapi latihan tetap membutuhkan waktu.",
      "locations": [
        "09",
        "10"
      ],
      "icons": [
        "battle",
        "time"
      ]
    },
    "M24": {
      "q": "Apa bedanya Ramuan Spesial dengan Potion?",
      "a": "Ramuan Spesial memberikan satu Skill Law, Passive, atau Copy dari lima pilihan acak. Gunakan sekali dalam Battle pada satu kartu sendiri atau lawan yang belum memiliki Skill tersebut. Harganya 7 Gold atau gratis jika memenuhi syarat. Jatah satu selama perjalanan.",
      "locations": [
        "05"
      ],
      "icons": [
        "potion"
      ]
    },
    "M25": {
      "q": "Apa bedanya Senjata Spesial dengan Weapon?",
      "a": "Senjata Spesial memberi satu Skill Powerup, Silence, atau Protect dari sembilan pilihan acak kepada satu anggota. Skill melekat selama ia masih bersama kalian. Tidak memberi bonus +3 Weapon biasa. Harganya 6 Gold atau gratis jika memenuhi syarat. Jatah satu selama perjalanan.",
      "locations": [
        "06"
      ],
      "icons": [
        "weapon"
      ]
    },
    "M26": {
      "q": "Apa yang terjadi jika kami kalah dalam Battle?",
      "a": "Jika ditawarkan setelah kalah, Menolak Tumbang memberi kesempatan mengulang Battle sekali dengan biaya 1 Time. Potion dan Ramuan Spesial yang sudah digunakan tidak kembali. Setelah menerima tawaran, kalian harus menyelesaikan Battle. Kalah lagi berarti Game Over.",
      "locations": [
        "09",
        "10"
      ],
      "icons": [
        "battle",
        "time",
        "terminal"
      ]
    },
    "M27": {
      "q": "Apakah takdir bisa diubah?",
      "a": "Di Kuil atau Pondok Penyihir, kalian dapat kembali ke sebuah titik perjalanan sebelumnya. Hanya sekali dalam satu petualangan. Semua progres setelah titik itu hilang dan tidak dapat dikembalikan. Kalian memperoleh Good Deed dan Bad Deed sekaligus, tetapi Ingatan tetap tersimpan.",
      "locations": [
        "02",
        "14"
      ],
      "icons": [
        "history",
        "good",
        "bad",
        "bookmark"
      ]
    },
    "M28": {
      "q": "Bagaimana mengingat informasi ini?",
      "a": "Tekan bookmark untuk menyimpan jawaban ke Ingatan di Catatan. Bertanya dan menyimpan jawaban tidak menggunakan Time atau memberi resource.",
      "locations": [
        "01",
        "02"
      ],
      "icons": [
        "bookmark",
        "history"
      ]
    },
    "M29": {
      "q": "Apakah ada jalan lain?",
      "a": "Ada jalan pintas bagi rombongan dengan keahlian tertentu. Ukuran rombongan juga bisa menentukan apakah suatu jalan dapat dilewati.",
      "locations": [
        "05",
        "08"
      ],
      "icons": []
    },
    "M30": {
      "q": "Mengapa kesempatan ini tidak tersedia?",
      "a": "Gembok menandakan aktivitas yang tidak tersedia. Buka rincian untuk melihat syarat yang belum terpenuhi. Beberapa kesempatan hanya tersedia pada waktu atau jumlah penggunaan tertentu.",
      "locations": [
        "04",
        "06",
        "07"
      ],
      "icons": [
        "lock"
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
    "11": {
      "M11": "Gold? Tentu kami menerimanya. Bayar untuk setiap orang yang ingin lewat.",
      "M19": "Kalian bisa membayar untuk lewat, atau kembali ke desa. Kalau mau melawan, itu pilihan kalian."
    },
    "14": {
      "M19": "Kalian datang untuk bertarung atau mencari jalan? Aku bersedia berunding dengan rombongan yang memenuhi syaratku."
    }
  }
};
