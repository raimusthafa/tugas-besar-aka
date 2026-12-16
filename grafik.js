import { groceryData } from "./datasetnew.js";
import { generateTestDataset } from "./setup_dataset.js";
import { LinearSearch, Searcher } from "./algoritma_search.js";
import { Sorter } from "./algoritma_sort.js";

const UKURAN = [100, 1000, 5000, 10000, 50000, 100000];
const SAMPEL = 10;

const linear = new LinearSearch();
const binary = new Searcher();
const cacheData = new Map();
const cacheUrut = new Map();

function ambilDataset(n, field) {
  if (!cacheData.has(n)) {
    cacheData.set(n, generateTestDataset(groceryData, n, 12345));
  }
  const data = cacheData.get(n);
  const kunci = `${field}:${n}`;
  if (!cacheUrut.has(kunci)) {
    cacheUrut.set(kunci, Sorter.mergeSort(data, field));
  }
  return { data, urut: cacheUrut.get(kunci) };
}

function buatTargets(data, urut, field, skenario) {
  const n = data.length;
  if (skenario === "best") {
    return {
      linear: [data[0][field]],
      binary: [urut[Math.floor((n - 1) / 2)][field]],
    };
  }
  if (skenario === "worst") {
    return { linear: ["\uffff"], binary: ["\uffff"] };
  }
  const rata = [];
  for (let i = 0; i < SAMPEL; i++) {
    const posisi = Math.floor(((i + 0.5) * n) / SAMPEL);
    rata.push(data[posisi][field]);
  }
  return { linear: rata, binary: rata };
}

function ukurBatch(algoritma, data, targets, field, ulang) {
  let totalLangkah = 0;
  const mulai = performance.now();
  for (const target of targets) {
    for (let i = 0; i < ulang; i++) {
      totalLangkah += algoritma.search(data, target, field).steps;
    }
  }
  const selesai = performance.now();
  const totalCari = targets.length * ulang;
  return {
    ms: (selesai - mulai) / totalCari,
    langkah: totalLangkah / totalCari,
  };
}

function perbaruiTabelGrafik(tabel, hasilBaris) {
  tabel.replaceChildren();
  const kepala = tabel.createTHead().insertRow();
  for (const teks of [
    "Ukuran (n)",
    "Linear (ms)",
    "Linear (langkah)",
    "Binary (ms)",
    "Binary (langkah)",
  ]) {
    const th = document.createElement("th");
    th.textContent = teks;
    kepala.append(th);
  }
  const badan = tabel.createTBody();
  for (const r of hasilBaris) {
    const tr = badan.insertRow();
    for (const val of [
      r.n.toLocaleString("id-ID"),
      r.linearMs.toFixed(4),
      Number(r.linearLangkah.toFixed(2)),
      r.binaryMs.toFixed(4),
      Number(r.binaryLangkah.toFixed(2)),
    ]) {
      tr.insertCell().textContent = val;
    }
  }
}

/**
 * Inisialisasi grafik perbandingan Chart.js untuk ukuran 100 s.d. 100.000
 * mengikuti struktur skenario pada benchmark.js tanpa memblokir UI.
 * @param {() => string} ambilField Callback yang mengembalikan field pencarian aktif.
 * @returns {() => Promise<void>} Fungsi untuk menjalankan ulang pengukuran grafik.
 */
export function inisialisasiGrafik(ambilField) {
  const canvas = document.getElementById("grafik-chart");
  const selectSkenario = document.getElementById("skenario-grafik");
  const tombolUkur = document.getElementById("ukur-grafik");
  const catatan = document.getElementById("catatan-grafik");
  const tabel = document.getElementById("tabel-grafik");

  let chart = null;
  let token = 0;

  function renderChart(titikBinary, titikLinear, field) {
    if (typeof Chart === "undefined") {
      catatan.textContent =
        "Library Chart.js gagal dimuat. Pastikan koneksi internet aktif.";
      return;
    }

    const labelX = `Data size (${field === "Product_ID" ? "ID" : "Nama"})`;

    if (chart) {
      chart.data.datasets[0].data = titikBinary;
      chart.data.datasets[1].data = titikLinear;
      chart.options.scales.x.title.text = labelX;
      chart.update("none");
      return;
    }

    chart = new Chart(canvas, {
      type: "line",
      data: {
        datasets: [
          {
            label: "Binary Search — O(log n)",
            data: titikBinary,
            borderColor: "#e68a2e",
            backgroundColor: "#ffffff",
            pointBorderColor: "#e68a2e",
            pointBackgroundColor: "#ffffff",
            pointBorderWidth: 2,
            pointRadius: 4,
            borderWidth: 2.2,
          },
          {
            label: "Linear Search — O(n)",
            data: titikLinear,
            borderColor: "#c53030",
            backgroundColor: "#ffffff",
            pointBorderColor: "#c53030",
            pointBackgroundColor: "#ffffff",
            pointBorderWidth: 2,
            pointRadius: 4,
            borderWidth: 2.2,
          },
        ],
      },
      options: {
        responsive: true,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            labels: { usePointStyle: true, pointStyle: "circle" },
          },
          tooltip: {
            callbacks: {
              title: (items) =>
                `n = ${Number(items[0].parsed.x).toLocaleString("id-ID")}`,
              label: (ctx) => {
                const ms = ctx.parsed.y;
                const langkah = Number(ctx.raw.langkah.toFixed(2));
                return `${ctx.dataset.label.split(" — ")[0]}: ${ms.toFixed(4)} ms (${(ms * 1000).toFixed(2)} µs, ${langkah} langkah)`;
              },
            },
          },
        },
        scales: {
          x: {
            type: "linear",
            min: UKURAN[0],
            max: UKURAN[UKURAN.length - 1],
            title: { display: true, text: labelX },
            ticks: {
              maxTicksLimit: 6,
              callback: (v) => Number(v).toLocaleString("id-ID"),
            },
            grid: { color: "#e5ebe7" },
            border: { color: "#8a9991" },
          },
          y: {
            beginAtZero: true,
            title: { display: true, text: "Running time (ms)" },
            grid: { color: "#e5ebe7" },
            border: { color: "#8a9991" },
          },
        },
      },
    });
  }

  async function perbarui() {
    const myToken = ++token;
    const field = ambilField();
    const skenario = selectSkenario.value;

    catatan.textContent = `Mengukur ${skenario} case (${field}) untuk ukuran 100 s.d. 100.000...`;

    // Warm-up ringan agar titik pertama tidak terpengaruh cold-start JIT
    const { data: d0, urut: u0 } = ambilDataset(100, field);
    linear.search(d0, "\uffff", field);
    binary.search(u0, "\uffff", field);

    const titikBinary = [];
    const titikLinear = [];
    const hasilBaris = [];

    for (const n of UKURAN) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (myToken !== token) return;

      const { data, urut } = ambilDataset(n, field);
      const targets = buatTargets(data, urut, field, skenario);
      const ulangLinear = n >= 50000 ? 10 : 40;
      const ulangBinary = 200;

      // Warm-up singkat per ukuran sebelum timer
      linear.search(data, targets.linear[0], field);
      binary.search(urut, targets.binary[0], field);

      const l = ukurBatch(linear, data, targets.linear, field, ulangLinear);
      const b = ukurBatch(binary, urut, targets.binary, field, ulangBinary);

      titikBinary.push({ x: n, y: b.ms, langkah: b.langkah });
      titikLinear.push({ x: n, y: l.ms, langkah: l.langkah });
      hasilBaris.push({
        n,
        linearMs: l.ms,
        linearLangkah: l.langkah,
        binaryMs: b.ms,
        binaryLangkah: b.langkah,
      });

      renderChart(titikBinary, titikLinear, field);
      perbaruiTabelGrafik(tabel, hasilBaris);
    }

    const label =
      skenario === "best"
        ? "Best case"
        : skenario === "worst"
          ? "Worst case"
          : "Average case";
    catatan.textContent = `${label} (${field}) selesai untuk n = 100 s.d. 100.000.`;
  }

  selectSkenario.addEventListener("change", perbarui);
  tombolUkur.addEventListener("click", perbarui);

  return perbarui;
}
