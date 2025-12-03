

// ===================================================================
// SERVER.JS — Backend ordenado, sin romper nada de tu funcionamiento
// ===================================================================

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const XLSX = require("xlsx");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));


// ============================================================
//  RUTAS + BASES DE DATOS
// ============================================================

const DATA_DIR = path.join(__dirname, "datos de flota");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const FLOTA_INDEX = path.join(DATA_DIR, "flotas.json");


// ============================================================
//  UTILIDADES: leer y escribir flotas
// ============================================================

function readFlotasIndex() {
    try {
        if (!fs.existsSync(FLOTA_INDEX)) {
            fs.writeFileSync(FLOTA_INDEX, JSON.stringify([]));
        }
        const raw = fs.readFileSync(FLOTA_INDEX, "utf8");
        return JSON.parse(raw || "[]");
    } catch (e) {
        console.error("Error leyendo flotas.json:", e);
        return [];
    }
}

function writeFlotasIndex(list) {
    fs.writeFileSync(FLOTA_INDEX, JSON.stringify(list, null, 2), "utf8");
}


// ============================================================
//  MULTER — manejo de archivos subidos
// ============================================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, DATA_DIR),
    filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`)
});

const upload = multer({ storage });


// ==================================================================
//  ENDPOINT PRINCIPAL: subir flota desde XLSX o JSON
// ==================================================================

app.post("/api/upload-flota", upload.single("file"), (req, res) => {
    try {
        const nombreFlota = req.body.nombreFlota || `Flota ${Date.now()}`;
        let vehicles = [];

        // JSON subido
        if (req.file && req.file.mimetype === "application/json") {
            const raw = fs.readFileSync(path.join(DATA_DIR, req.file.filename), "utf8");
            const parsed = JSON.parse(raw);
            vehicles = parsed.vehiculos || [];

            fs.unlinkSync(path.join(DATA_DIR, req.file.filename));
        }

        // XLSX subido
        else if (req.file && req.file.originalname.endsWith(".xlsx")) {
            const wb = XLSX.readFile(path.join(DATA_DIR, req.file.filename));
            const sheet = wb.SheetNames[0];
            const data = XLSX.utils.sheet_to_json(wb.Sheets[sheet], { defval: "" });

            vehicles = data.map(r => ({
                id: `veh_${Date.now()}_${Math.random()}`,
                tipo: r.tipo || r["Tipo de vehículo"] || "",
                marca: r.marca || "",
                modelo: r.modelo || "",
                motor: r.motor || "",
                patente: r.patente || "",
                anio: r.anio || r["Año"] || ""
            }));

            fs.unlinkSync(path.join(DATA_DIR, req.file.filename));
        }

        // JSON directo en el body
        else if (req.body.vehiculos) {
            vehicles = req.body.vehiculos.map(v => ({
                ...v,
                id: v.id || `veh_${Date.now()}_${Math.random()}`
            }));
        }

        // Crear XLSX de la flota generada
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(vehicles);
        XLSX.utils.book_append_sheet(wb, ws, "Flota");

        const fileName = `${Date.now()}_${nombreFlota.replace(/\s+/g, "_")}.xlsx`;
        XLSX.writeFile(wb, path.join(DATA_DIR, fileName));

        // Registrar flota en flotas.json
        const flotas = readFlotasIndex();
        const id = `flota_${Date.now()}`;

        const newEntry = {
            id,
            nombre: nombreFlota,
            file: fileName,
            createdAt: new Date().toISOString(),
            vehiculos: vehicles
        };

        flotas.push(newEntry);
        writeFlotasIndex(flotas);

        res.json({ ok: true, id, entry: newEntry });

    } catch (err) {
        console.error(err);
        res.status(500).json({ ok: false, error: "Error interno al subir flota" });
    }
});


// ============================================================
//  GET — listar todas las flotas
// ============================================================

app.get("/api/flotas", (req, res) => {
    const flotas = readFlotasIndex();

    res.json(
        flotas.map(f => ({
            id: f.id,
            nombre: f.nombre,
            createdAt: f.createdAt
        }))
    );
});


// ============================================================
//  GET — obtener una flota por ID
// ============================================================

app.get("/api/flota/:id", (req, res) => {
    const id = req.params.id;
    const flotas = readFlotasIndex();

    const found = flotas.find(f => f.id === id);
    if (!found) {
        return res.status(404).json({ ok: false, error: "Flota no encontrada" });
    }

    res.json({
        ok: true,
        nombre: found.nombre,
        createdAt: found.createdAt,
        vehiculos: found.vehiculos || []
    });
});


// ============================================================
//  PUT — actualizar vehículos de una flota
// ============================================================

app.put("/api/flota/:id", (req, res) => {
    const id = req.params.id;
    const { vehiculos } = req.body;

    if (!Array.isArray(vehiculos)) {
        return res.status(400).json({ ok: false, msg: "vehiculos debe ser un array" });
    }

    const flotas = readFlotasIndex();
    const idx = flotas.findIndex(f => f.id === id);

    if (idx === -1) {
        return res.status(404).json({ ok: false, msg: "Flota no encontrada" });
    }

    flotas[idx].vehiculos = vehiculos;

    writeFlotasIndex(flotas);

    // Regenerar XLSX actualizado
    try {
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(vehiculos);
        XLSX.utils.book_append_sheet(wb, ws, "Flota");

        const fileName = `${id}_${flotas[idx].nombre.replace(/\s+/g, "_")}.xlsx`;
        XLSX.writeFile(wb, path.join(DATA_DIR, fileName));

        flotas[idx].xlsx = fileName;
        writeFlotasIndex(flotas);

    } catch (err) {
        console.error("Error generando XLSX:", err);
    }

    res.json({ ok: true, msg: "Flota actualizada correctamente" });
});


// ============================================================
//  DELETE — eliminar UN vehículo de una flota
// ============================================================

app.delete("/api/flota/:id/vehiculo/:vehId", (req, res) => {
    const flotaId = req.params.id;
    const vehId = req.params.vehId;

    const flotas = readFlotasIndex();
    const idx = flotas.findIndex(f => f.id === flotaId);

    if (idx === -1) {
        return res.status(404).json({ ok: false, msg: "Flota no encontrada" });
    }

    flotas[idx].vehiculos = flotas[idx].vehiculos.filter(v => String(v.id) !== String(vehId));

    writeFlotasIndex(flotas);
    res.json({ ok: true });
});


// ============================================================
//  DELETE — eliminar flota completa
// ============================================================

app.delete("/api/flota/:id", (req, res) => {
    const id = req.params.id;
    const flotas = readFlotasIndex();

    const nuevaLista = flotas.filter(f => f.id !== id);

    if (nuevaLista.length === flotas.length) {
        return res.status(404).json({ ok: false, msg: "Flota no encontrada" });
    }

    writeFlotasIndex(nuevaLista);

    res.json({ ok: true, msg: "Flota eliminada correctamente" });
});


// ============================================================
//  SERVIR INDEX
// ============================================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "mis flotas", "index.html"));
});


// ============================================================
//  INICIAR SERVIDOR
// ============================================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor corriendo en puerto", PORT));

