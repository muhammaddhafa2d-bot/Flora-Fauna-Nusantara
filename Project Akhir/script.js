document.addEventListener("DOMContentLoaded", function() {
    // Footer dimuat dari footer.html (jika halaman punya placeholder-nya)
    const footerBox = document.getElementById('footer-placeholder');
    if (footerBox) {
        fetch('footer.html')
            .then(response => response.text())
            .then(data => { footerBox.innerHTML = data; })
            .catch(error => console.error("Error loading footer:", error));
    }

    // Slider hero otomatis (hanya di halaman Beranda)
    if (document.getElementById("heroSliderImg")) {
        gantiSlideHero(true);
        mulaiIntervalHero();
    }
    
    // Inisialisasi dropdown wilayah & tampilkan spesies
    muatOpsiWilayah();
    tampilkanSpesies();

    // Inisialisasi daftar Taman Nasional di Beranda
    muatOpsiPulauTN();
    tampilkanTamanNasional();

    // Upload foto formulir (hanya di halaman Kontribusi)
    if (document.getElementById("formLaporan")) inisialisasiUploadFoto();

    // Halaman detail: baca ?nama=... dari URL
    if (document.getElementById("detNama")) {
        const nama = new URLSearchParams(window.location.search).get("nama");
        const item = dataSpesies.find(s => s.nama === nama);
        if (item) {
            isiDetailSpesies(item);
        } else {
            window.location.replace("flora-fauna.html");
        }
    }
});

const slidesHero = [
    {
        gambar: "image/Logo/Raflesia.jpg",
        tag: "FLORA ENDEMIK NUSANTARA",
        judul: "Tumbuhan Parasit Rafflesia Arnoldi",
        deskripsi: "Tumbuhan parasit terbesar di dunia yang ditemukan di hutan hujan tropis Indonesia.",
        spesies: "Raflesia Arnoldi"
    },
    {
        gambar: "image/Logo/Komodo.jpg",
        tag: "FAUNA ENDEMIK NUSANTARA",
        judul: "Komodo, Kadal Raksasa Purba",
        deskripsi: "Kadal raksasa purba yang hidup di kepulauan Nusa Tenggara.",
        spesies: "Komodo"
    },
    {
        gambar: "image/Logo/Harimau.jpg",
        tag: "FAUNA TERANCAM PUNAH",
        judul: "Harimau Sumatra, Raja Hutan Terakhir",
        deskripsi: "Subspesies harimau endemik yang berjuang bertahan hidup di belantara Sumatra.",
        spesies: "Harimau Sumatra"
    }
];

let currentIndexHero = 0;
let autoSlideInterval;
let pauseTimeout;

function gantiSlideHero(langsung = false) {
    const imgElement = document.getElementById("heroSliderImg");
    const tagElement = document.getElementById("heroTag");
    const titleElement = document.getElementById("heroTitle");
    const descElement = document.getElementById("heroDesc");

    if (!imgElement) return;

    const terapkanSlide = () => {
        const current = slidesHero[currentIndexHero];
        if (imgElement.getAttribute("src") !== current.gambar) {
            imgElement.src = current.gambar;
        }
        imgElement.alt = current.judul;
        tagElement.textContent = current.tag;
        titleElement.textContent = current.judul;
        descElement.textContent = current.deskripsi;

        const card = document.querySelector(".hero-image-card");
        if (card) {
            card.title = `Klik untuk melihat detail ${current.spesies || current.judul}`;
        }

        imgElement.style.opacity = 1;
        imgElement.style.transform = "scale(1)";
    };

    if (langsung) {
        terapkanSlide();
        return;
    }

    imgElement.style.opacity = 0;
    imgElement.style.transform = "scale(1.02)";

    setTimeout(terapkanSlide, 300);
}

function gantiSlideOtomatis() {
    currentIndexHero = (currentIndexHero + 1) % slidesHero.length;
    gantiSlideHero();
}

function mulaiIntervalHero() {
    clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(gantiSlideOtomatis, 6000);
}

function geserSlide(arah, e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    currentIndexHero += arah;

    if (currentIndexHero >= slidesHero.length) {
        currentIndexHero = 0;
    } else if (currentIndexHero < 0) {
        currentIndexHero = slidesHero.length - 1;
    }

    gantiSlideHero();

    clearInterval(autoSlideInterval);
    clearTimeout(pauseTimeout);

    pauseTimeout = setTimeout(() => {
        mulaiIntervalHero();
    }, 7000); 
}

// Buka detail spesies ketika slide hero diklik
function bukaDetailDariHero() {
    const current = slidesHero[currentIndexHero];
    if (!current) return;

    let target = null;
    // 1. Cari berdasarkan nama spesies yang terdefinisi
    if (current.spesies && typeof dataSpesies !== "undefined") {
        target = dataSpesies.find(s => s.nama.toLowerCase() === current.spesies.toLowerCase());
        if (!target) {
            target = dataSpesies.find(s => 
                s.nama.toLowerCase().includes(current.spesies.toLowerCase()) ||
                current.spesies.toLowerCase().includes(s.nama.toLowerCase())
            );
        }
    }

    // 2. Fallback pencarian berdasarkan judul slide
    if (!target && typeof dataSpesies !== "undefined") {
        const cari = (current.judul || "").toLowerCase();
        target = dataSpesies.find(s => cari.includes(s.nama.toLowerCase()));
    }

    if (target) {
        bukaDetailSpesies(target);
    }
}

function handleHeroKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        bukaDetailDariHero();
    }
}

const KELOLA_VIDEO = {
    tipe: "lokal", // Ubah ke "lokal" jika menggunakan file video .mp4 Anda
    sumberLokal: "vidio/video.mp4", 
    sumberYoutube: "https://youtu.be/UuFiLwMd1lQ" 
};

function putarVideo() {
    const modal = document.getElementById("modalVideo");
    const videoLokal = document.getElementById("playerVideoLokal");
    const videoIframe = document.getElementById("videoIframe");
    if (!modal) return;

    modal.classList.add("show");
    document.body.style.overflow = "hidden";

    if (KELOLA_VIDEO.tipe === "lokal") {
        videoIframe.style.display = "none";
        videoIframe.src = "";
        
        videoLokal.style.display = "block";
        document.getElementById("videoSource").src = KELOLA_VIDEO.sumberLokal;
        videoLokal.load();
        videoLokal.play(); // Putar video lokal secara otomatis
    } else {
        videoLokal.style.display = "none";
        videoLokal.pause();
        
        videoIframe.style.display = "block";
        // Parameter ?autoplay=1 memastikan video YouTube langsung diputar
        videoIframe.src = KELOLA_VIDEO.sumberYoutube + "?autoplay=1";
    }
}

function tutupVideo() {
    const modal = document.getElementById("modalVideo");
    const videoLokal = document.getElementById("playerVideoLokal");
    const videoIframe = document.getElementById("videoIframe");
    if (!modal) return;

    modal.classList.remove("show");
    document.body.style.overflow = "";

    if (videoLokal) {
        videoLokal.pause();
        videoLokal.currentTime = 0;
    }
    if (videoIframe) {
        videoIframe.src = "";
    }
}

function tutupVideoLuar(e) {
    if (e.target.id === "modalVideo") {
        tutupVideo();
    }
}

const dataSpesies = [
    {
        nama: "Raflesia Arnoldi",
        subnama: "Bunga Raksasa Parasit Terbesar",
        ilmiah: "Rafflesia arnoldii",
        asal: "Bengkulu & Sumatra",
        kategori: "Tumbuhan",
        status: "Dilindungi (Langka)",
        habitat: "Hutan Hujan Sumatra",
        peran: "Flora Parasit Endemik Nusantara",
        gambar: "image/flora/Raflesia.jpg", // Sesuaikan path folder gambar Anda
        deskripsi: "Rafflesia arnoldii terkenal sebagai bunga tunggal terbesar di dunia yang tumbuh tanpa memiliki daun, batang, maupun akar sejati. Tumbuhan ini hidup secara parasit pada tumbuhan merambat (tenda liana).",
        deskripsi2: "Saat mekar sempurna, bunga ini memancarkan aroma khas menyerupai bangkai untuk menarik lalat dan serangga penyerbuk. Keunikannya menjadikan Raflesia sebagai salah satu ikon botani paling dilindungi di Indonesia.",
        keunikan: [
            { ikon: "kilau", judul: "Bunga Raksasa", desc: "Diameter bunga yang mekar dapat mencapai ukuran lebih dari 1 meter dengan bobot belasan kilogram." },
            { ikon: "pohon", judul: "Sifat Parasit", desc: "Tidak memiliki klorofil dan sepenuhnya bergantung pada tumbuhan inang (tumbuhan merambat Tetrastigma)." },
            { ikon: "angin", judul: "Aroma Bangkai", desc: "Mengeluarkan bau menyengat untuk mengundang serangga penyerbuk ke pusat bunga." },
            { ikon: "perisai", judul: "Umur Singkat", desc: "Fase mekar bunga sangat pendek, biasanya hanya bertahan sekitar 5 sampai 7 hari sebelum akhirnya layu." }
        ]
    },
    {
        nama: "Komodo",
        subnama: "Biawak Raksasa",
        ilmiah: "Varanus komodoensis",
        asal: "Nusa Tenggara Timur",
        kategori: "Hewan",
        status: "Dilindungi (Terancam Punah)",
        habitat: "Habitat Asli TN Komodo",
        peran: "Predator Puncak Savana",
        gambar: "image/fauna/Komodo.jpg",
        deskripsi: "Komodo adalah spesies kadal terbesar dan terberat yang masih hidup di muka bumi. Hewan purba asli Indonesia ini merupakan predator puncak di habitat aslinya, mendiami savana dan pesisir pulau-pulau di Nusa Tenggara Timur seperti Pulau Komodo, Rinca, dan Flores.",
        deskripsi2: "Dikenal karena kemampuan adaptasinya yang luar biasa, komodo berburu dengan mengandalkan kesabaran, kamuflase alami, serta gigitan berdaya racun tinggi yang melemahkan mangsanya sebelum disantap perlahan.",
        keunikan: [
            { ikon: "penggaris", judul: "Panjang Hingga 3 Meter", desc: "Dapat tumbuh hingga panjang 3,1 meter dengan berat rata-rata 70 sampai 90 kilogram pada spesimen dewasa." },
            { ikon: "makan", judul: "Karnivora Pemangsa", desc: "Pemakan daging yang memburu satwa liar seperti rusa timor, babi hutan, burung, hingga bangkai alami." },
            { ikon: "angin", judul: "Penciuman Sangat Tajam", desc: "Memanfaatkan lidah kuning bercabang untuk mendeteksi aroma makanan dan keberadaan mangsa hingga jarak berkilometer." },
            { ikon: "globe", judul: "Satwa Endemik Indonesia", desc: "Hanya dapat dijumpai secara alami di kepulauan Nusa Tenggara Timur dan menjadi warisan kebanggaan fauna nasional." }
        ]
    },
    {
        nama: "Rasamala",
        subnama: "Pohon Hutan Raksasa",
        ilmiah: "Altingia excelsa",
        asal: "Jawa Barat",
        kategori: "Tumbuhan",
        status: "Dilindungi",
        habitat: "Hutan Pegunungan Jawa Barat",
        peran: "Pohon Raksasa Hutan Pegunungan",
        gambar: "image/flora/Rasamala.jpg",
        deskripsi: "Rasamala merupakan pohon hutan berukuran sangat besar yang tumbuh di kawasan pegunungan lembap. Pohon ini menjadi ciri khas ekosistem hutan pegunungan tinggi di Jawa Barat.",
        deskripsi2: "Batangnya yang lurus dan kokoh menjadikannya salah satu penyusun utama kanopi hutan. Selain bernilai ekologis, rasamala juga sejak lama dimanfaatkan masyarakat sebagai bahan bangunan dan menghasilkan getah beraroma khas.",
        keunikan: [
            { ikon: "pohon", judul: "Tinggi Menjulang", desc: "Dapat tumbuh hingga ketinggian puluhan meter menembus kanopi hutan." },
            { ikon: "perisai", judul: "Kayu Keras", desc: "Menghasilkan kayu bernilai tinggi yang tahan terhadap berbagai kondisi." },
            { ikon: "burung", judul: "Habitat Satwa", desc: "Menjadi tempat berlindung berbagai burung endemik pegunungan." },
            { ikon: "air", judul: "Konservasi Air", desc: "Akar kuatnya berperan penting menjaga cadangan air tanah pegunungan." }
        ]
    },
    {
        nama: "Harimau Sumatra",
        subnama: "Raja Hutan Terakhir Sumatra",
        ilmiah: "Panthera tigris sumatrae",
        asal: "Sumatra",
        kategori: "Hewan",
        status: "Kritis (Terancam Punah)",
        habitat: "Hutan Hujan & Pegunungan Sumatra",
        peran: "Predator Puncak Ekosistem",
        gambar: "image/fauna/Harimau.jpg",
        deskripsi: "Subspesies harimau terakhir yang tersisa di Indonesia. Dikenal dengan loreng yang rapat dan warna oranye tua yang sangat khas.",
        deskripsi2: "Sebagai predator puncak, Harimau Sumatra berperan penting dalam menjaga keseimbangan populasi satwa di ekosistem hutan hujan. Satwa ini menghadapi ancaman serius dari perburuan liar dan hilangnya habitat asli.",
        keunikan: [
            { ikon: "cakar", judul: "Loreng Khas", desc: "Memiliki garis-garis hitam yang lebih rapat dibanding jenis harimau lainnya." },
            { ikon: "air", judul: "Perenang Andal", desc: "Menyukai air dan sering berenang untuk melintasi sungai atau berburu." },
            { ikon: "pohon", judul: "Teritorial", desc: "Jantan menjelajahi area jelajah yang sangat luas untuk menjaga wilayahnya." },
            { ikon: "shield", judul: "Satwa Kunci", desc: "Keberadaannya menjadi penanda utama kesehatan ekosistem hutan Sumatra." }
        ]
    },
    {
        nama: "Cendrawasih Kuning Besar",
        subnama: "Burung Surga Papua & Maluku",
        ilmiah: "Paradisaea apoda",
        asal: "Maluku & Papua",
        kategori: "Hewan",
        status: "Dilindungi (Rentan)",
        habitat: "Hutan Dataran Rendah Papua",
        peran: "Burung Surga Indonesia Timur",
        gambar: "image/fauna/Cendrawasih.jpg",
        deskripsi: "Dikenal sebagai burung surga dengan bulu ekor hiasan yang spektakuler. Menjadi salah satu ikon keanekaragaman fauna Indonesia timur.",
        deskripsi2: "Cendrawasih jantan berkumpul di dahan-dahan tertentu untuk memamerkan bulu hiasnya kepada betina. Pemandangan ini menjadikannya salah satu satwa paling dicari para pengamat burung, sekaligus satwa yang dilindungi dari perburuan.",
        keunikan: [
            { ikon: "kilau", judul: "Bulu Indah", desc: "Memiliki rumbai bulu kuning keemasan yang sangat memesona saat musim kawin." },
            { ikon: "musik", judul: "Tarian Mating", desc: "Melakukan atraksi tarian unik di dahan pohon untuk menarik pasangan." },
            { ikon: "pohon", judul: "Habitat Kanopi", desc: "Menghuni hutan dataran rendah dan wilayah pinggiran hutan hujan." },
            { ikon: "globe", judul: "Simbol Fauna", desc: "Merupakan lambang kekayaan hayati satwa liar endemik Indonesia Timur." }
        ]
    },
    {
        nama: "Anggrek Hitam",
        subnama: "Maskot Flora Kalimantan",
        ilmiah: "Coelogyne pandurata",
        asal: "Kalimantan",
        kategori: "Tumbuhan",
        status: "Dilindungi",
        habitat: "Hutan Hujan Kalimantan",
        peran: "Anggrek Endemik Kalimantan",
        gambar: "image/flora/AnggrekHitam.jpg",
        deskripsi: "Anggrek hitam merupakan anggrek epifit yang dikenal dengan bagian bibir bunganya yang berwarna gelap pekat. Tumbuhan ini menjadi flora identitas khas Kalimantan.",
        deskripsi2: "Keindahannya membuat anggrek hitam banyak diburu, sementara hutan tempat ia tumbuh terus menyusut. Karena itu spesies ini dilindungi dan menjadi salah satu simbol upaya pelestarian flora Kalimantan.",
        keunikan: [
            { ikon: "kilau", judul: "Warna Unik", desc: "Bibir bunga hitam pekat kontras dengan kelopak hijau cerah yang elegan." },
            { ikon: "angin", judul: "Aroma Harum", desc: "Mengeluarkan wangi semerbak khas yang menarik serangga penyerbuk." },
            { ikon: "pohon", judul: "Sifat Epifit", desc: "Tumbuh menempel pada batang pohon tinggi di pedalaman hutan lembap." },
            { ikon: "perisai", judul: "Status Langka", desc: "Populasinya di alam liar semakin terancam akibat alih fungsi hutan." }
        ]
    },
    
    {
        nama: "Burung Kasuari",
        subnama: "Kasuari Gelambir-Ganda",
        ilmiah: "Casuarius casuarius",
        asal: "Papua & Maluku",
        kategori: "Hewan",
        status: "Dilindungi (Rentan)",
        habitat: "Hutan Hujan Dataran Rendah Papua",
        peran: "Penyebar Biji Utama Hutan Tropis",
        gambar: "image/fauna/Kasuari.jpg", // Sesuaikan path folder gambar Anda
        deskripsi: "Kasuari adalah salah satu burung terbesar di dunia yang tidak bisa terbang. Dikenal dengan ciri khas helm bertanduk di kepala (kasque) dan warna kulit leher biru-merah yang mencolok.",
        deskripsi2: "Meskipun tampak anggun dan eksotis, kasuari dikenal sebagai salah satu burung paling soliter dan berbahaya di dunia jika merasa terancam, berkat cakar kakinya yang kuat dan tajam seperti belati.",
        keunikan: [
            { ikon: "penggaris", judul: "Postur Raksasa", desc: "Dapat tumbuh hingga ketinggian hampir 2 meter dengan bobot mencapai puluhan kilogram." },
            { ikon: "cakar", judul: "Cakar Berbahaya", desc: "Memiliki cakar tengah di setiap kaki yang panjang dan tajam untuk pertahanan diri." },
            { ikon: "pohon", judul: "Penyebar Benih", desc: "Berperan besar dalam ekosistem hutan karena memakan buah utuh dan menyebarkan bijinya." },
            { ikon: "globe", judul: "Endemik Timur", desc: "Merupakan salah satu ikon keanekaragaman satwa liar paling dilindungi di tanah Papua." }
        ]
    },
    {
        nama: "Kantil",
        subnama: "Bunga Tradisional Nusantara",
        ilmiah: "Magnolia × alba",
        asal: "Jawa Tengah",
        kategori: "Tumbuhan",
        status: "Lestari / Budaya",
        habitat: "Pekarangan & Taman Budaya Jawa",
        peran: "Bunga Sakral Tradisi Jawa",
        gambar: "image/flora/Kantil.jpg",
        deskripsi: "Kantil dikenal sebagai tumbuhan berbunga harum yang mempunyai nilai sejarah dan budaya yang sangat kental bagi masyarakat Jawa.",
        deskripsi2: "Bunganya yang putih krem mekar dengan wangi paling kuat pada sore hingga malam hari. Hingga kini kantil masih lekat dalam berbagai upacara adat, dan banyak ditanam di keraton, makam, serta pekarangan rumah.",
        keunikan: [
            { ikon: "angin", judul: "Aroma Khas", desc: "Mengeluarkan wangi semerbak yang kuat terutama pada sore dan malam hari." },
            { ikon: "kilau", judul: "Nilai Budaya", desc: "Sering digunakan dalam berbagai upacara tradisional dan ritual kebudayaan lokal." },
            { ikon: "rumah", judul: "Tanaman Hias", desc: "Banyak ditanam di pekarangan rumah sebagai peneduh sekaligus pengharum alami." },
            { ikon: "bunga", judul: "Struktur Kelopak", desc: "Memiliki susunan kelopak berwarna putih krem yang berlapis indah." }
        ]
    }
];

// MENGISI DROPDOWN WILAYAH OTOMATIS
function muatOpsiWilayah() {
    const selectWilayah = document.getElementById("filterWilayah");
    if (!selectWilayah) return;
    
    const setWilayah = new Set();
    dataSpesies.forEach(item => setWilayah.add(item.asal));

    setWilayah.forEach(wilayah => {
        const option = document.createElement("option");
        option.value = wilayah;
        option.textContent = wilayah;
        selectWilayah.appendChild(option);
    });
}

const IKON = {
    penggaris: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
    makan: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    angin: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    pohon: '<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"/><path d="M12 22v-3"/>',
    perisai: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    burung: '<path d="M16 7h.01"/><path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"/><path d="m20 7 2 .5-2 .5"/><path d="M10 18v3"/><path d="M14 17.75V21"/><path d="M7 18a6 6 0 0 0 3.84-10.61"/>',
    air: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
    kilau: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.29 1.29L3 12l5.8 1.9a2 2 0 0 1 1.29 1.29L12 21l1.9-5.8a2 2 0 0 1 1.29-1.29L21 12l-5.8-1.9a2 2 0 0 1-1.29-1.29Z"/>',
    rumah: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    bunga: '<circle cx="12" cy="12" r="3"/><path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"/><path d="M12 7.5V9"/><path d="M7.5 12H9"/><path d="M16.5 12H15"/><path d="M12 16.5V15"/>',
    musik: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    segitiga: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    lingkaranSeru: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    daun: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    panahKanan: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    cakar: '<path d="M19 19c-3.5 0-5-2-5-5V7h-2v7c0 3-1.5 5-5 5"/><path d="M9 3v4"/><path d="M15 3v4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
};

function svgIkon(nama, kelas) {
    return '<svg class="ico ' + (kelas || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IKON[nama] || IKON.daun) + '</svg>';
}

function infoStatus(status) {
    if (/kritis/i.test(status)) return { kelas: "status-kritis", ikon: "lingkaranSeru" };
    if (/terancam|rentan|dilindungi/i.test(status)) return { kelas: "status-waspada", ikon: "perisai" };
    return { kelas: "status-aman", ikon: "daun" };
}

function toggleMenu() {
    const menu = document.getElementById("menuNav");
    if (!menu) return;
    const terbuka = menu.classList.contains("open");
    terbuka ? tutupMenu() : bukaMenu();
}

function bukaMenu() {
    const menu = document.getElementById("menuNav");
    const tombol = document.getElementById("navToggle");
    if (menu) menu.classList.add("open");
    if (tombol) {
        tombol.classList.add("open");
        tombol.setAttribute("aria-expanded", "true");
        tombol.setAttribute("aria-label", "Tutup menu navigasi");
    }
}

function tutupMenu() {
    const menu = document.getElementById("menuNav");
    const tombol = document.getElementById("navToggle");
    if (!menu || !tombol) return;
    menu.classList.remove("open");
    tombol.classList.remove("open");
    tombol.setAttribute("aria-expanded", "false");
    tombol.setAttribute("aria-label", "Buka menu navigasi");
}

document.addEventListener("click", (e) => {
    if (!e.target.closest("#navbar")) tutupMenu();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        tutupMenu();
        tutupVideo();
        tutupModalTN();
    }
});
window.addEventListener("resize", () => {
    if (window.innerWidth > 768) tutupMenu();
});

// ==========================================
// HALAMAN DETAIL SPESIES
// ==========================================
// Pindah ke halaman detail.html untuk spesies yang dipilih
function bukaDetailSpesies(item) {
    window.location.href = "detail.html?nama=" + encodeURIComponent(item.nama);
}

// Mengisi isi halaman detail.html
function isiDetailSpesies(item) {
    document.title = item.nama + " - Puspa & Satwa Nusantara";
    const gambar = document.getElementById("detGambar");
    if (gambar) {
        gambar.src = item.gambar;
        gambar.alt = item.nama;
    }

    const detHabitat = document.getElementById("detHabitat");
    if (detHabitat) detHabitat.textContent = item.habitat || item.asal;

    const detAsalGambar = document.getElementById("detAsalGambar");
    if (detAsalGambar) detAsalGambar.textContent = item.asal;

    const st = infoStatus(item.status);
    const wrapStatus = document.getElementById("detStatusWrap");
    if (wrapStatus) {
        wrapStatus.className = "badge-status " + st.kelas;
    }
    const detStatusIkon = document.getElementById("detStatusIkon");
    if (detStatusIkon) detStatusIkon.innerHTML = IKON[st.ikon];

    const detStatus = document.getElementById("detStatus");
    if (detStatus) detStatus.textContent = item.status;

    const detLokasi = document.getElementById("detLokasi");
    if (detLokasi) detLokasi.textContent = item.asal;

    const detNama = document.getElementById("detNama");
    if (detNama) detNama.textContent = item.nama;

    const detSubNama = document.getElementById("detSubNama");
    if (detSubNama) detSubNama.textContent = "(" + item.subnama + ")";

    const detIlmiah = document.getElementById("detIlmiah");
    if (detIlmiah) detIlmiah.textContent = item.ilmiah;

    const boxDesk = document.getElementById("detDeskripsi");
    if (boxDesk) {
        boxDesk.innerHTML = "";
        [item.deskripsi, item.deskripsi2].filter(Boolean).forEach(teks => {
            const p = document.createElement("p");
            p.textContent = teks;
            boxDesk.appendChild(p);
        });
    }

    const gridKeunikan = document.getElementById("detKeunikanGrid");
    if (gridKeunikan) {
        gridKeunikan.innerHTML = "";
        (item.keunikan || []).forEach((k, i) => {
            const div = document.createElement("div");
            div.className = "keunikan-item";
            div.innerHTML = `
                <div class="keunikan-ikon ikon-v${i % 4}">${svgIkon(k.ikon)}</div>
                <h4>${k.judul}</h4>
                <p>${k.desc}</p>
            `;
            gridKeunikan.appendChild(div);
        });
    }

    isiSpesiesTerkait(item);
    window.scrollTo(0, 0);
}

function isiSpesiesTerkait(item) {
    const seksi = document.getElementById("detTerkaitSection");
    const grid = document.getElementById("detTerkaitGrid");
    if (!seksi || !grid) return;

    const adalahHewan = item.kategori === "Hewan";

    // FILTER: Hanya ambil spesies lain yang kategori-nya SAMA (sama-sama Hewan atau sama-sama Tumbuhan)
    const terkait = dataSpesies.filter(x => x !== item && x.kategori === item.kategori).slice(0, 3);

    grid.innerHTML = "";
    if (terkait.length === 0) {
        seksi.style.display = "none";
        return;
    }
    seksi.style.display = "";

    // Ubah judul dan deskripsi secara dinamis sesuai kategori
    const detTerkaitJudul = document.getElementById("detTerkaitJudul");
    if (detTerkaitJudul) {
        detTerkaitJudul.textContent = adalahHewan ? "Spesies Satwa Terkait Lainnya" : "Spesies Tumbuhan Terkait Lainnya";
    }

    const detTerkaitDesc = document.getElementById("detTerkaitDesc");
    if (detTerkaitDesc) {
        detTerkaitDesc.textContent = adalahHewan 
            ? "Satwa liar Nusantara lain yang turut menjaga keseimbangan ekosistem alam." 
            : "Flora Nusantara lain yang tumbuh dan berperan penting dalam ekosistem hutan.";
    }

    terkait.forEach(t => {
        const st = infoStatus(t.status);
        const ikonStatus = st.kelas === "status-kritis" ? "lingkaranSeru" : (st.kelas === "status-waspada" ? "segitiga" : "daun");
        const kartu = document.createElement("article");
        kartu.className = "related-card";
        kartu.onclick = () => bukaDetailSpesies(t);
        kartu.innerHTML = `
            <div class="related-img">
                <img src="${t.gambar}" alt="${t.nama}" loading="lazy">
                <span class="related-status ${st.kelas}">${svgIkon(ikonStatus)}${t.status}</span>
            </div>
            <div class="related-body">
                <div class="related-title">
                    <h3>${t.nama}</h3>
                    <span class="related-ilmiah">${t.ilmiah}</span>
                </div>
                <p class="related-peran">${t.peran || t.subnama}</p>
                <p class="related-desc">${t.deskripsi}</p>
                <button type="button" class="related-btn">Lihat Detail ${svgIkon("panahKanan")}</button>
            </div>
        `;
        grid.appendChild(kartu);
    });
}

function tampilkanSpesies() {
    const daftar = document.getElementById("daftar-flora");
    const pencarianEl = document.getElementById("pencarian");
    const filterTipeEl = document.getElementById("filterTipe");
    const filterWilayahEl = document.getElementById("filterWilayah");

    if (!daftar) return;

    const kataKunci = pencarianEl ? pencarianEl.value.toLowerCase().trim() : "";
    const tipePilih = filterTipeEl ? filterTipeEl.value : "Semua";
    const wilayahPilih = filterWilayahEl ? filterWilayahEl.value : "Semua";

    const filtered = dataSpesies.filter(item => {
        const cocokTipe = (tipePilih === "Semua" || item.kategori === tipePilih);
        const cocokWilayah = (wilayahPilih === "Semua" || item.asal === wilayahPilih);
        const cocokKeyword = (
            item.nama.toLowerCase().includes(kataKunci) ||
            item.asal.toLowerCase().includes(kataKunci) ||
            item.ilmiah.toLowerCase().includes(kataKunci) ||
            item.kategori.toLowerCase().includes(kataKunci)
        );
        return cocokTipe && cocokWilayah && cocokKeyword;
    });

    daftar.innerHTML = "";

    if (filtered.length === 0) {
        daftar.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: var(--text-muted);">Tidak ada data spesies yang cocok dengan filter atau pencarian Anda.</div>';
        return;
    }

    filtered.forEach(item => {
        const kartu = document.createElement("article");
        kartu.className = "card";
        kartu.onclick = () => bukaDetailSpesies(item);

        const badgeWarna = item.kategori === "Tumbuhan" ? "🌿 Tumbuhan" : "🐾 Hewan";

        kartu.innerHTML = `
            <img src="${item.gambar}" alt="${item.nama}" loading="lazy" decoding="async">
            <div class="card-body">
                <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                    <span class="badge">${badgeWarna}</span>
                    <span class="badge" style="background: #eef4f1; color: #5a6b60;">📍 ${item.asal}</span>
                </div>
                <h3>${item.nama}</h3>
                <p>${item.deskripsi}</p>
            </div>
        `;
        daftar.appendChild(kartu);
    });
}

function submitForm(e) {
    e.preventDefault();
    alert("Terima kasih! Laporan temuan spesies Anda berhasil terkirim dan akan diverifikasi oleh kurator.");
    const formLaporan = document.getElementById("formLaporan");
    if (formLaporan) formLaporan.reset();
    hapusFotoTemuan();
    window.location.href = 'index.html';
}

// ==========================================
// PENGELOLAAN UPLOAD FOTO TEMUAN
// ==========================================
function previewFotoTemuan(event) {
    const input = event.target || document.getElementById("fotoTemuan");
    const file = input && input.files && input.files[0];
    if (!file) return;

    // Validasi tipe file harus berupa gambar
    if (!file.type.startsWith("image/")) {
        alert("Harap pilih file gambar yang valid (JPG, JPEG, PNG, atau WEBP).");
        hapusFotoTemuan();
        return;
    }

    // Validasi ukuran file (maksimal 2 MB)
    const maksUkuran = 2 * 1024 * 1024;
    if (file.size > maksUkuran) {
        alert("Ukuran gambar melebihi 2 MB. Harap pilih gambar dengan ukuran yang lebih kecil.");
        hapusFotoTemuan();
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const previewImg = document.getElementById("previewImg");
        const previewNama = document.getElementById("previewNamaFile");
        const previewUkuran = document.getElementById("previewUkuranFile");
        const uploadPlaceholder = document.getElementById("uploadPlaceholder");
        const uploadPreview = document.getElementById("uploadPreview");

        if (previewImg) previewImg.src = e.target.result;
        if (previewNama) previewNama.textContent = file.name;
        if (previewUkuran) {
            const kb = (file.size / 1024).toFixed(1);
            previewUkuran.textContent = kb > 1024 
                ? `${(kb / 1024).toFixed(2)} MB` 
                : `${kb} KB`;
        }

        if (uploadPlaceholder) uploadPlaceholder.style.display = "none";
        if (uploadPreview) uploadPreview.style.display = "flex";
    };
    reader.readAsDataURL(file);
}

function hapusFotoTemuan(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const inputFoto = document.getElementById("fotoTemuan");
    const previewImg = document.getElementById("previewImg");
    const uploadPlaceholder = document.getElementById("uploadPlaceholder");
    const uploadPreview = document.getElementById("uploadPreview");

    if (inputFoto) inputFoto.value = "";
    if (previewImg) previewImg.src = "";
    if (uploadPlaceholder) uploadPlaceholder.style.display = "flex";
    if (uploadPreview) uploadPreview.style.display = "none";
}

function inisialisasiUploadFoto() {
    const area = document.getElementById("uploadArea");
    const input = document.getElementById("fotoTemuan");
    const form = document.getElementById("formLaporan");
    if (!area || !input) return;

    // Efek drag and drop
    ['dragenter', 'dragover'].forEach(eventName => {
        area.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            area.classList.add('drag-over');
        });
    });

    ['dragleave', 'drop'].forEach(eventName => {
        area.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            area.classList.remove('drag-over');
        });
    });

    area.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        if (dt && dt.files && dt.files.length > 0) {
            input.files = dt.files;
            previewFotoTemuan({ target: input });
        }
    });

    if (form) {
        form.addEventListener('reset', () => {
            hapusFotoTemuan();
        });
    }
}

// ==========================================
// PETA SEBARAN & TAMAN NASIONAL (BERANDA)
// ==========================================
const infoZonaSebaran = {
    semua: {
        judul: "3 Zona Biogeografi Nusantara",
        teks: "Klik salah satu wilayah pada peta atau pilih tab zona di atas untuk melihat ciri khas flora, fauna, dan pembagian garis sebarannya."
    },
    asiatis: {
        judul: "Zona Asiatis (Paparan Sunda — Barat Garis Wallace)",
        teks: "Meliputi Sumatra, Jawa, Bali, dan Kalimantan. Beriklim tropis basah dengan hutan hujan lebat berisi Rafflesia arnoldii, Anggrek Hitam, dan Rasamala, serta mamalia besar seperti Harimau Sumatra, Badak Jawa, dan Orangutan."
    },
    peralihan: {
        judul: "Zona Peralihan / Wallacea (Antara Garis Wallace & Weber)",
        teks: "Meliputi Sulawesi dan Kepulauan Nusa Tenggara. Wilayah kepulauan ini memiliki tingkat endemisitas tinggi seperti Komodo, Anoa, Babirusa, Burung Maleo, serta flora khas Lontar, Cendana, dan Eboni Sulawesi."
    },
    australis: {
        judul: "Zona Australis (Paparan Sahul — Timur Garis Weber)",
        teks: "Meliputi Papua dan kepulauan Maluku bagian timur. Kaya akan flora Matoa, Sagu, dan Eucalyptus, serta fauna berbulu indah dan berkantung seperti Cendrawasih, Kasuari, Kuskus, dan Kanguru Pohon."
    }
};

function pilihZonaPeta(zona) {
    const info = infoZonaSebaran[zona] || infoZonaSebaran.semua;
    const judulEl = document.getElementById("petaInfoJudul");
    const teksEl = document.getElementById("petaInfoTeks");
    if (judulEl) judulEl.textContent = info.judul;
    if (teksEl) teksEl.textContent = info.teks;

    document.querySelectorAll(".peta-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.zona === zona);
    });

    document.querySelectorAll(".map-zone").forEach(grup => {
        if (zona === "semua") {
            grup.classList.remove("dimmed", "highlighted");
        } else {
            const cocok = grup.dataset.zona === zona;
            grup.classList.toggle("highlighted", cocok);
            grup.classList.toggle("dimmed", !cocok);
        }
    });

    document.querySelectorAll(".zona-card").forEach(kartu => {
        kartu.classList.toggle("active", zona !== "semua" && kartu.dataset.zona === zona);
    });
}

const dataTamanNasional = [
    {
        nama: "Taman Nasional Gunung Leuser",
        zona: "Asiatis",
        pulau: "Sumatra",
        provinsi: "Aceh & Sumatra Utara",
        gambar: "image/taman-nasional/gunung-leuser.jpg",
        deskripsi: "Kawasan hutan hujan tropis dataran rendah hingga pegunungan di Sumatra yang menjadi habitat empat satwa kunci sekaligus dan beragam bunga raksasa endemik.",
        flora: "Rafflesia arnoldii, Bunga Bangkai (Amorphophallus), Meranti, Damar",
        fauna: "Harimau Sumatra, Orangutan Sumatra, Gajah Sumatra, Badak Sumatra"
    },
    {
        nama: "Taman Nasional Tanjung Puting",
        zona: "Asiatis",
        pulau: "Kalimantan",
        provinsi: "Kalimantan Tengah",
        gambar: "image/taman-nasional/tanjung-puting.jpg",
        deskripsi: "Ekosistem hutan rawa gambut, hutan kerangas, dan sungai hitam yang menjadi pusat rehabilitasi dan konservasi primata khas Kalimantan.",
        flora: "Anggrek Hitam, Ramin, Nipah, Meranti Rawa, Kantong Semar",
        fauna: "Orangutan Kalimantan, Bekantan, Owa-owa, Beruang Madu, Enggang"
    },
    {
        nama: "Taman Nasional Lore Lindu",
        zona: "Peralihan",
        pulau: "Sulawesi",
        provinsi: "Sulawesi Tengah",
        gambar: "image/taman-nasional/lore-lindu.jpg",
        deskripsi: "Hutan pegunungan berkabut di jantung Wallacea yang menyimpan kekayaan satwa endemik Sulawesi serta situs megalitik kuno.",
        flora: "Eboni Sulawesi, Leda (Eucalyptus deglupta), Anggrek Serat, Rotan",
        fauna: "Anoa Dataran Tinggi, Babirusa, Tarsius, Burung Maleo, Kuskus Beruang"
    },
    {
        nama: "Taman Nasional Komodo",
        zona: "Peralihan",
        pulau: "Nusa Tenggara",
        provinsi: "Nusa Tenggara Timur",
        gambar: "image/taman-nasional/tn-komodo.jpg",
        deskripsi: "Kepulauan savana kering, bukit lontar, dan perairan terumbu karang tempat hidup kadal purba terbesar di dunia di zona peralihan Wallacea.",
        flora: "Pohon Lontar, Asam Jawa, Kesambi, Mangrove, Padang Savana",
        fauna: "Komodo, Rusa Timor, Kerbau Liar, Kakaktua Jambul Kuning, Pari Manta"
    },
    {
        nama: "Taman Nasional Lorentz",
        zona: "Australis",
        pulau: "Papua",
        provinsi: "Papua Tengah & Pegunungan",
        gambar: "image/taman-nasional/lorentz.jpg",
        deskripsi: "Kawasan konservasi terbesar di Asia Tenggara yang membentang dari rawa pesisir tropis hingga puncak bersalju abadi Pegunungan Jayawijaya.",
        flora: "Matoa, Pandan Gunung, Nothofagus, Anggrek Papua, Nipah",
        fauna: "Cendrawasih Ekor Panjang, Kasuari Gelambir Ganda, Kanguru Pohon, Kuskus"
    },
    {
        nama: "Taman Nasional Wasur",
        zona: "Australis",
        pulau: "Papua",
        provinsi: "Papua Selatan",
        gambar: "image/taman-nasional/wasur.jpg",
        deskripsi: "Lahan basah dan sabana luas di selatan Papua yang menjadi persinggahan jutaan burung migran serta rumah bagi satwa khas Paparan Sahul.",
        flora: "Kayu Putih (Melaleuca), Sagu, Eucalyptus, Akasia, Teratai Rawa",
        fauna: "Walabi Lincah, Kasuari Gelambir Satu, Burung Cendrawasih, Pelikan"
    }
];

function muatOpsiPulauTN() {
    const selectPulau = document.getElementById("filterPulauTN");
    if (!selectPulau) return;

    const setPulau = new Set();
    dataTamanNasional.forEach(item => setPulau.add(item.pulau));

    setPulau.forEach(pulau => {
        const option = document.createElement("option");
        option.value = pulau;
        option.textContent = pulau;
        selectPulau.appendChild(option);
    });
}

function tampilkanTamanNasional() {
    const daftar = document.getElementById("daftar-taman-nasional");
    if (!daftar) return;

    const cariEl = document.getElementById("pencarianTN");
    const zonaEl = document.getElementById("filterZonaTN");
    const pulauEl = document.getElementById("filterPulauTN");

    const kataKunci = cariEl ? cariEl.value.toLowerCase().trim() : "";
    const zonaPilih = zonaEl ? zonaEl.value : "Semua";
    const pulauPilih = pulauEl ? pulauEl.value : "Semua";

    const filtered = dataTamanNasional.filter(item => {
        const cocokZona = (zonaPilih === "Semua" || item.zona === zonaPilih);
        const cocokPulau = (pulauPilih === "Semua" || item.pulau === pulauPilih);
        const cocokKeyword = (
            item.nama.toLowerCase().includes(kataKunci) ||
            item.zona.toLowerCase().includes(kataKunci) ||
            item.pulau.toLowerCase().includes(kataKunci) ||
            item.provinsi.toLowerCase().includes(kataKunci) ||
            item.flora.toLowerCase().includes(kataKunci) ||
            item.fauna.toLowerCase().includes(kataKunci)
        );
        return cocokZona && cocokPulau && cocokKeyword;
    });

    daftar.innerHTML = "";

    if (filtered.length === 0) {
        daftar.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px; color: var(--text-muted);">Tidak ada taman nasional yang cocok dengan filter atau pencarian Anda.</div>';
        return;
    }

    filtered.forEach(item => {
        const kartu = document.createElement("article");
        kartu.className = "card";
        kartu.onclick = () => bukaModalTN(item);

        const labelZona = item.zona === "Asiatis"
            ? "🌿 Zona Asiatis"
            : item.zona === "Peralihan"
                ? "🦎 Zona Peralihan"
                : "🦜 Zona Australis";

        kartu.innerHTML = `
            <img src="${item.gambar}" alt="${item.nama}" loading="lazy" decoding="async">
            <div class="card-body">
                <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                    <span class="badge">${labelZona}</span>
                    <span class="badge" style="background: #eef4f1; color: #5a6b60;">📍 ${item.provinsi}</span>
                </div>
                <h3>${item.nama}</h3>
                <p>${item.deskripsi}</p>
            </div>
        `;
        daftar.appendChild(kartu);
    });
}

function sorotTamanNasional(namaTN) {
    const item = dataTamanNasional.find(t => t.nama === namaTN);
    if (item) bukaModalTN(item);
}

function bukaModalTN(item) {
    const modal = document.getElementById("modalTN");
    if (!modal) return;

    document.getElementById("tnModalImg").src = item.gambar;
    document.getElementById("tnModalImg").alt = item.nama;
    document.getElementById("tnModalZona").textContent = "Zona " + item.zona;
    document.getElementById("tnModalLokasi").textContent = "📍 " + item.provinsi;
    document.getElementById("tnModalNama").textContent = item.nama;
    document.getElementById("tnModalDesc").textContent = item.deskripsi;
    document.getElementById("tnModalFlora").textContent = item.flora;
    document.getElementById("tnModalFauna").textContent = item.fauna;

    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}

function tutupModalTN() {
    const modal = document.getElementById("modalTN");
    if (!modal) return;
    modal.classList.remove("show");
    document.body.style.overflow = "";
}

function tutupModalTNLuar(e) {
    if (e.target.id === "modalTN") {
        tutupModalTN();
    }
}

// ==========================================
// PEMUTAR AUDIO PRIBADI (HALAMAN DOKUMENTER)
// ==========================================
function tambahAudioLokal(event) {
    const input = event.target;
    const file = input && input.files && input.files[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
        alert("Harap pilih file audio yang valid (MP3, WAV, OGG, atau M4A).");
        input.value = "";
        return;
    }

    const daftar = document.getElementById("daftarAudioLokal");
    const judulInput = document.getElementById("judulAudioLokal");
    if (!daftar) return;

    const urlObjek = URL.createObjectURL(file);
    const judul = (judulInput && judulInput.value.trim()) || file.name.replace(/\.[^/.]+$/, "");
    const ukuranKB = (file.size / 1024).toFixed(1);
    const ukuranLabel = ukuranKB > 1024 ? `${(ukuranKB / 1024).toFixed(2)} MB` : `${ukuranKB} KB`;

    const item = document.createElement("div");
    item.className = "audio-local-item";

    const meta = document.createElement("div");
    meta.className = "audio-local-meta";
    const strong = document.createElement("strong");
    strong.textContent = judul;
    const span = document.createElement("span");
    span.textContent = `${file.name} (${ukuranLabel})`;
    meta.appendChild(strong);
    meta.appendChild(span);

    const player = document.createElement("audio");
    player.controls = true;
    player.autoplay = true;
    player.src = urlObjek;

    const btnHapus = document.createElement("button");
    btnHapus.type = "button";
    btnHapus.className = "btn-hapus-audio";
    btnHapus.textContent = "Hapus";
    btnHapus.onclick = () => {
        player.pause();
        URL.revokeObjectURL(urlObjek);
        item.remove();
    };

    item.appendChild(meta);
    item.appendChild(player);
    item.appendChild(btnHapus);
    daftar.prepend(item);

    if (judulInput) judulInput.value = "";
    input.value = "";
}