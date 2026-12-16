import { groceryData } from './datasetnew.js';
import { generateTestDataset } from './setup_dataset.js';
import { Sorter } from "./algoritma_sort.js";
import { LinearSearch, Searcher } from "./algoritma_search.js";

const UKURAN = [100, 1000, 5000, 10000, 50000, 100000]; // jumlah data yang diuji
const ULANG = 100; //pengulangan tiap target
const SAMPEL = 20; // jumlah target averahe case

const linear = new LinearSearch();
const binary = new Searcher();

// 1. ukur rata2 waktu dan langkah satu algoritma
function ukur(algoritma, data, targets, field){
    let totalLangkah = 0;
    // running time
    const mulai = performance.now(); //timer mulai

    for(const target of targets){
        for(let i = 0; i < ULANG; i++){ // tiap target diulang 'ULANG' (100) kali
            totalLangkah += algoritma.search(data, target, field).steps;
        }
    }

    const selesai = performance.now(); // timer selesai
    const totalCari = targets.length * ULANG;

    return{
        waktu: (selesai - mulai) / totalCari, // rata-rata waktu (ms) per pencarian
        langkah: totalLangkah / totalCari
    };
}

function buatSkenario(data, urut, field){
    const n = data.length;

    const rata = [];
    for(let i = 0; i < SAMPEL; i++){ // average case
        const  posisi = Math.floor((i + 0.5) * n / SAMPEL); // ambil posisi rata-rata
        rata.push(data[posisi][field]);
    }

    const pertama = data[0][field]; // best linear
    const tengah = urut[Math.floor((n-1)/2)][field]; // best binary
    const tidakAda = "\uffff"; // worst + biar selalu ke kanan sampe abis (log2n + 1 langkah)

    return{
        best: {linear: [pertama], binary: [tengah]},
        average: { linear: rata, binary: rata},
        worst: { linear: [tidakAda], binary: [tidakAda]}
    }
}

// field: "Product_Name" atau "Product_ID"
export function runBenchmark(field = "Product_Name") {
    const hasil = [];

    for(const n of UKURAN){
        const data = generateTestDataset(groceryData, n, 12345);
        const urut = Sorter.mergeSort(data, field); // di luar timer
        const skenario = buatSkenario(data, urut, field);

        for(const nama in skenario){
            const target = skenario[nama];

            // hasilnya dibuang biar ga rusak perbandingan
            ukur(linear, data, target.linear, field);
            ukur(binary, urut, target.binary, field);

            const l = ukur(linear, data, target.linear, field);
            const b = ukur(binary, urut, target.binary, field);

            hasil.push({
                n,
                skenario: nama,
                linear_ms: l.waktu,
                linear_langkah: l.langkah,
                binary_ms: b.waktu,
                binary_langkah: b.langkah
            });
        }
    }
    return hasil;
}