// Fungsi untuk membuat 'greeting' berdasarkan waktu lokal
function getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) {
        return "Selamat Pagi";
    } else if (hour >= 11 && hour < 15) {
        return "Selamat Siang";
    } else if (hour >= 15 && hour < 18) {
        return "Selamat Sore";
    } else {
        return "Selamat Malam";
    }
}

// Fungsi untuk inisialisasi Dashboard
// Ambil data user yang login dari localStorage (kunci 'loggedInUser' atau 'user')
function getLoggedInUser() {
    try {
        const stored = localStorage.getItem('loggedInUser') || localStorage.getItem('user');
        if (!stored) return null;
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
            // Pastikan memiliki properti nama dan role minimal
            return {
                nama: parsed.nama || parsed.name || parsed.fullName || parsed.username || 'Tamu',
                role: parsed.role || parsed.level || parsed.roleName || '-'
            };
        }
    } catch (e) {
        // Jika parsing gagal, abaikan dan kembalikan null
    }
    return null;
}

function initializeDashboard() {
    const greetingElement = document.getElementById('greeting');
    const user = getLoggedInUser(); // <-- Panggil fungsi baru

    if (greetingElement) {
        let nameToDisplay = "Tamu"; 

        if (user) {
            // Mengambil nama dan role yang disimpan di localStorage
            nameToDisplay = `${user.nama} (${user.role})`; 
        } 
        
        greetingElement.textContent = `${getGreeting()}, ${nameToDisplay}!`;
    }
}

// Fungsi untuk Menampilkan Data Stok
function renderStokTable() {
    const tableBody = document.getElementById('stokTableBody');
    if (!tableBody) return;

    tableBody.innerHTML = ''; // Kosongkan tabel sebelum merender ulang
    
    // Pastikan dataBahanAjar tersedia dan merupakan array global (dari data.js)
    if (typeof dataBahanAjar === 'undefined' || !Array.isArray(dataBahanAjar)) {
        tableBody.innerHTML = '<tr><td colspan="10" style="text-align:center; color:red;">Gagal memuat data bahan ajar.</td></tr>';
        return;
    }
    
    dataBahanAjar.forEach((item, index) => {
        const row = tableBody.insertRow();
        
        // 1. Format Harga menjadi mata uang (contoh: Rp 55.000)
        const formattedHarga = new Intl.NumberFormat('id-ID', { 
            style: 'currency', 
            currency: 'IDR', 
            minimumFractionDigits: 0 
        }).format(Number(item.harga) || 0); // Pastikan harga adalah angka

        const tersedia = Number(item.stok) > 0;
        
        // Memasukkan data ke dalam sel tabel (sesuai urutan header di stok.html)
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = item.kodeLokasi || item.kode || '-';
        row.insertCell(2).textContent = item.kodeBarang || item.kode || '-';
        row.insertCell(3).textContent = item.namaBarang || item.nama || '-';
        row.insertCell(4).textContent = item.edisi || '-';      // Edisi
        row.insertCell(5).textContent = item.jenisBarang || '-'; // Jenis Barang
        row.insertCell(6).textContent = item.stok != null ? item.stok : '-';        // Jumlah Stok
        row.insertCell(7).textContent = formattedHarga;   // HARGA (BARU)
        row.insertCell(8).textContent = item.ISBN || '-';        // ISBN (BARU)
        
        // Sel Status
        const statusCell = row.insertCell(9); 
        statusCell.textContent = tersedia ? "Tersedia" : "Habis";
        statusCell.className = tersedia ? 'status-tersedia' : 'status-habis';
    });
}

// Fungsi untuk Menambah Stok Baru (Digunakan di stock.html)
function addStokBaru() {
    const kodeLokasi = prompt("Masukkan Kode Lokasi (contoh: 0JKT01):");
    if (kodeLokasi === null) return; // dibatalkan
    const kodeBarang = prompt("Masukkan Kode Barang (contoh: ASIP4301):");
    if (kodeBarang === null) return;
    const namaBarang = prompt("Masukkan Nama Bahan Ajar:");
    if (namaBarang === null) return;
    const edisi = prompt("Masukkan Edisi (mis. 1, 2, 3):");
    if (edisi === null) return;
    const jenisBarang = prompt("Masukkan Jenis Barang (mis. BMP):");
    if (jenisBarang === null) return;
    const stokInput = prompt("Masukkan Jumlah Stok (angka):");
    if (stokInput === null) return;
    const hargaInput = prompt("Masukkan Harga (angka, tanpa simbol):");
    if (hargaInput === null) return;
    const isbn = prompt("Masukkan ISBN (opsional):");
    if (isbn === null) {} // boleh kosong

    const stok = parseInt(stokInput.replace(/\D/g, ''), 10);
    const harga = parseInt(hargaInput.replace(/\D/g, ''), 10);

    if (!kodeBarang || !namaBarang || isNaN(stok) || isNaN(harga)) {
        alert("Input tidak valid atau dibatalkan.");
        return;
    }

    const newStok = {
        kodeLokasi: kodeLokasi.toUpperCase(),
        kodeBarang: kodeBarang.toUpperCase(),
        namaBarang: namaBarang,
        edisi: edisi || '-',
        jenisBarang: jenisBarang || '-',
        stok: stok,
        harga: harga,
        ISBN: isbn || '-'
    };

    // Tambahkan ke data dummy
    if (Array.isArray(dataBahanAjar)) {
        dataBahanAjar.push(newStok);
    } else {
        window.dataBahanAjar = [newStok];
    }

    // Render ulang tabel
    renderStokTable();
    alert(`Stok ${newStok.kodeBarang} berhasil ditambahkan!`);
}

// Fungsi untuk mencari dan menampilkan tracking (Digunakan di tracking.html)
function searchTracking() {
    const inputEl = document.getElementById('doNumberInput');
    const doNumber = inputEl ? inputEl.value.trim() : '';
    const resultDiv = document.getElementById('trackingResult');

    if (!resultDiv) return;

    if (doNumber === "") {
        resultDiv.innerHTML = '<p class="alert-error">Masukkan Nomor Delivery Order (DO).</p>';
        return;
    }

    const data = (typeof dataTracking !== 'undefined') ? dataTracking[doNumber] : null; // Mengambil data dari objek dataTracking

    if (!data) {
        resultDiv.innerHTML = '<p class="alert-error">Nomor DO tidak ditemukan.</p>';
        return;
    }

    // Tentukan warna progress bar berdasarkan progress
    let progress = 0;
    if (data.status === "Diterima") progress = 100;
    else if (data.status === "Dalam Perjalanan") progress = 75;
    else if (data.status === "Dikirim") progress = 50;

    let progressBarColor = 'red';
    if (progress >= 75) {
        progressBarColor = 'green';
    } else if (progress >= 50) {
        progressBarColor = 'orange';
    } else if (progress > 0) {
        progressBarColor = 'yellow';
    }

    // Format mata uang: terima angka atau string berformat
    let totalValue = 0;
    if (typeof data.total === 'number') totalValue = data.total;
    else if (typeof data.total === 'string') totalValue = Number(String(data.total).replace(/\D/g, '')) || 0;

    const formattedBayar = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(totalValue);

    //detail tracking history
    const historyList = (Array.isArray(data.perjalanan) ? data.perjalanan : []).map(item => 
        `<li>[${item.waktu}] ${item.keterangan}</li>`
    ).join('');

    resultDiv.innerHTML = `
        <div class="tracking-card">
            <h3>Hasil Pelacakan DO: ${data.nomorDO}</h3>
            <p><strong>Nama Mahasiswa:</strong> ${data.nama}</p>
            <p><strong>Alamat Pengiriman:</strong> ${data.alamatPengiriman}</p> <div class="status-box">
                <p><strong>Status Pengiriman:</strong> <span class="status-label">${data.status}</span></p>
                <div class="progress-container">
                    <div class="progress-bar" style="width: ${progress}%; background-color: ${progressBarColor};">
                        ${progress}%
                    </div>
                </div>
            </div>

            <h4>Detail Ekspedisi</h4>
            <table class="detail-table">
                <tr><td>Ekspedisi</td><td>: ${data.ekspedisi}</td></tr>
                <tr><td>Tanggal Kirim</td><td>: ${data.tanggalKirim}</td></tr>
                <tr><td>Total Berat</td><td>: ${data.totalBerat}</td></tr> <tr><td>Total Pembayaran</td><td>: ${formattedBayar}</td></tr>
            </table>

            <h4>Riwayat Perjalanan</h4>
            <ul class="history-list">${historyList}</ul>
        </div>
    `;
}

// Panggil fungsi inisialisasi saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi Dashboard
    initializeDashboard();

    // Inisialisasi Tabel Stok jika berada di halaman stock.html
    if (document.getElementById('stokTableBody')) {
        renderStokTable();
    }
    
    // Hubungkan fungsi tambah stok ke tombol
    const tambahStokBtn = document.getElementById('tambahStokBtn');
    if (tambahStokBtn) {
        tambahStokBtn.addEventListener('click', addStokBaru);
    }
});