import { useState, useEffect } from "react";

function App() {
  // 1. State yang dipakai: Menyimpan daftar roket yang sudah rapi, status loading, dan pesan error
  const [launches, setLaunches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State update untuk interaktif
  const [filterAgensi, setFilterAgensi] = useState("Semua");
  const [keyword, setKeyword] = useState("");

  // 2. Fetching data
  useEffect(() => {
    async function ambilJadwalRoket() {
      try {
        const response = await fetch(
          "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=20"
        );

        // jaga jaga jika API terkena limit (429) atau server bermasalah
        if (!response.ok) {
          throw new Error(`Server merespons dengan status: ${response.status}`);
        }

        const data = await response.json();

        // 3. lapisan manipulasi key (.map + Optional Chaining): Meratakan nested object
        const dataTerstandar = data.results.map((item) => ({
          id: item.id,
          misi: item.name ?? "Nama Misi Tidak Diketahui",
          perusahaan: item.launch_service_provider?.name ?? "Agensi Tidak Diketahui",
          status: item.status?.name ?? "Status Belum Tersedia",
          lokasi: item.pad?.location?.name ?? "Lokasi Tidak Diketahui",
          waktu: item.net
        }));

        setLaunches(dataTerstandar);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    ambilJadwalRoket();
  }, []);

  // logika filter ganda (Agensi + Kata Kunci Misi)
  const launchesTersaring = launches.filter(({ perusahaan, misi }) => {
    const cocokAgensi =
      filterAgensi === "Semua" ||
      perusahaan.toLowerCase().includes(filterAgensi.toLowerCase());

    const cocokKeyword = misi.toLowerCase().includes(keyword.toLowerCase());

    return cocokAgensi && cocokKeyword;
  });

  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif", maxWidth: "800px", margin: "0 auto" }}>
      <h1>Tracker Peluncuran Roket</h1>
      <p style={{ color: "#888" }}>Data real-time jadwal peluncuran antariksa global</p>

      {/* Panel control & filter search */}
      <div style={{ margin: "20px 0", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {["Semua", "SpaceX", "Rocket Lab"].map((agensi) => (
            <button
              key={agensi}
              onClick={() => setFilterAgensi(agensi)}
              style={{
                padding: "8px 16px",
                borderRadius: "6px",
                border: "1px solid #444",
                backgroundColor: filterAgensi === agensi ? "#0066cc" : "#222",
                color: "#fff",
                cursor: "pointer",
                fontWeight: filterAgensi === agensi ? "bold" : "normal"
              }}
            >
              {agensi}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Cari nama misi atau roket (misal: Falcon, Electron)..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #444",
            backgroundColor: "#1a1a1a",
            color: "#fff"
          }}
        />
      </div>
        
      {/* Kondisi 1: Ketika Loading */}
      {isLoading && <p>Menghubungi penyedia</p>}

      {/* Kondisi 2: Kalo Terjadi Error */}
      {error && (
        <div style={{ padding: "12px", backgroundColor: "#fee", color: "#c00", borderRadius: "8px" }}>
          Gagal memuat jadwal: {error}
        </div>
      )}

      {/* Kondisi 3: Data Berhasil fetching */}
      {!isLoading && !error && (
        <div>
          <p>
            Menampilkan <strong>{launchesTersaring.length}</strong> dari {launches.length} jadwal peluncuran:
          </p>

          {/* Peringatan ramah jika hasil filter kosong */}
          {launchesTersaring.length === 0 ? (
            <p style={{ color: "#888", padding: "20px", border: "1px dashed #444", borderRadius: "8px" }}>
              Tidak ada jadwal peluncuran yang cocok dengan filter saat ini.
            </p>
          ) : (
            launchesTersaring.map(({ id, misi, perusahaan, status, lokasi, waktu }) => (
              <div
                key={id}
                style={{
                  border: "1px solid #333",
                  borderRadius: "8px",
                  padding: "16px",
                  marginBottom: "12px"
                }}
              >
                <span style={{ fontSize: "12px", fontWeight: "bold", color: "#4da6ff" }}>
                  {perusahaan}
                </span>
                <h3 style={{ margin: "6px 0" }}>{misi}</h3>
                <p style={{ margin: "4px 0", fontSize: "14px" }}>
                  <strong>Status:</strong> {status}
                </p>
                <p style={{ margin: "4px 0", fontSize: "14px", color: "#aaa" }}>
                  <strong>Lokasi:</strong> {lokasi}
                </p>
                <small style={{ color: "#777" }}>
                  Jadwal (UTC): {new Date(waktu).toLocaleString("id-ID")}
                </small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;