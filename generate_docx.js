const { Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType, BorderStyle, AlignmentType, HeadingLevel } = require('docx');
const fs = require('fs');

// Data pengujian
const testData = [
    {
        title: "Tabel 1. Pengujian Scenario Black-Box Fitur Login",
        rows: [
            ["1", "Login dengan data valid", "Memasukkan email dan password yang benar", "Berhasil masuk ke halaman dashboard", "Sesuai", "Valid"],
            ["2", "Login dengan password salah", "Memasukkan email benar, password salah", "Menampilkan pesan \"Email atau password salah\"", "Sesuai", "Valid"],
            ["3", "Login dengan email tidak terdaftar", "Memasukkan email yang tidak ada di database", "Menampilkan pesan \"Email tidak ditemukan\"", "Sesuai", "Valid"],
            ["4", "Login dengan kolom kosong", "Mengosongkan email dan password", "Menampilkan pesan \"Email dan password wajib diisi\"", "Sesuai", "Valid"]
        ]
    },
    {
        title: "Tabel 2. Pengujian Scenario Black-Box Fitur Registrasi Member",
        rows: [
            ["1", "Registrasi dengan data lengkap", "Mengisi semua field (nama, email, password, department)", "Member berhasil terdaftar dan masuk ke sistem", "Sesuai", "Valid"],
            ["2", "Registrasi tanpa memilih department", "Tidak memilih department saat registrasi", "Menampilkan pesan \"Department wajib dipilih\"", "Sesuai", "Valid"],
            ["3", "Registrasi dengan email sudah terdaftar", "Mengisi email yang sudah ada di database", "Menampilkan pesan \"Email sudah terdaftar\"", "Sesuai", "Valid"],
            ["4", "Password tidak memenuhi kriteria", "Memasukkan password kurang dari 8 karakter", "Menampilkan pesan \"Password minimal 8 karakter\"", "Sesuai", "Valid"]
        ]
    },
    {
        title: "Tabel 3. Pengujian Scenario Black-Box Fitur Absensi dengan GPS",
        rows: [
            ["1", "Check-in dalam radius lokasi", "Melakukan absen di dalam radius 100m dari kantor", "Absensi berhasil tercatat dengan keterangan \"Hadir\"", "Sesuai", "Valid"],
            ["2", "Check-in di luar radius lokasi", "Melakukan absen di luar radius yang ditentukan", "Menampilkan pesan \"Anda berada di luar area kerja\"", "Sesuai", "Valid"],
            ["3", "Absensi dengan foto selfie", "Upload foto saat absensi", "Foto tersimpan dan absensi tercatat", "Sesuai", "Valid"],
            ["4", "Absensi lebih dari sekali per hari", "Mencoba absen masuk 2x dalam sehari", "Menampilkan pesan \"Anda sudah melakukan absensi hari ini\"", "Sesuai", "Valid"]
        ]
    },
    {
        title: "Tabel 4. Pengujian Scenario Black-Box Fitur Evaluasi KPI",
        rows: [
            ["1", "Input nilai KPI karyawan", "Manager mengisi nilai KPI anggota tim", "Nilai KPI tersimpan dan tampil di dashboard", "Sesuai", "Valid"],
            ["2", "Melihat evaluasi KPI", "Karyawan membuka halaman KPI", "Menampilkan data evaluasi berdasarkan periode", "Sesuai", "Valid"],
            ["3", "Filter KPI berdasarkan periode", "Memilih bulan dan tahun tertentu", "Data KPI sesuai dengan periode yang dipilih", "Sesuai", "Valid"],
            ["4", "Export laporan KPI", "Klik tombol export pada halaman KPI", "File laporan berhasil diunduh dengan data lengkap", "Sesuai", "Valid"]
        ]
    }
];

const headers = ["No", "Skenario Pengujian", "Test Case", "Hasil yang Diharapkan", "Hasil Pengujian", "Kesimpulan"];

function createTable(data) {
    const headerRow = new TableRow({
        children: headers.map(h => new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })],
            shading: { fill: "CCCCCC" }
        }))
    });

    const rows = data.rows.map(row => new TableRow({
        children: row.map(cell => new TableCell({
            children: [new Paragraph({ text: cell })]
        }))
    }));

    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, ...rows]
    });
}

const doc = new Document({
    sections: [{
        children: [
            new Paragraph({
                text: "3.4 Pengujian Black Box",
                heading: HeadingLevel.HEADING_1
            }),
            new Paragraph({
                text: "Pengujian black box adalah pengujian perangkat lunak yang berfokus untuk mengetahui fungsional dari suatu sistem. Pengujian ini bertujuan untuk mengetahui apakah sistem sudah bekerja dengan baik atau belum dengan cara melakukan pengujian pada setiap halaman sistem."
            }),
            new Paragraph({ text: "" }),
            ...testData.flatMap(data => [
                new Paragraph({
                    text: data.title,
                    heading: HeadingLevel.HEADING_2
                }),
                createTable(data),
                new Paragraph({ text: "" })
            ])
        ]
    }]
});

Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync("pengujian_blackbox.docx", buffer);
    console.log("✅ File Word berhasil dibuat: pengujian_blackbox.docx");
});
