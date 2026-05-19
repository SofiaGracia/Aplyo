import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const input = fs.readFileSync(path.resolve(__dirname, "input.txt"), "utf8");

const prompt = `
Eres un sistema que extrae información estructurada de las ofertas de empleo.

Recibes texto sin formato copiado de LinkedIn que contiene mucho ruido (botones, publicidad, elementos de experiencia de usuario).

Tu tarea es:

- Ignorar TODO el ruido de LinkedIn
- Extraer solo la información real del anuncio de empleo
- Devolver SOLO un JSON válido
- No añadir explicaciones
- Si en alguno de los campos la información no existe, utiliza null (no "" ni [], ni 0)
- Modalidad: solo "Remoto", "Presencial", "Híbrido", null
- Extrae el salario aunque esté en texto libre o rango implícito
- Si no se indica -> null

Esquema obligatorio:
{
  "oferta": {
    "empresa": {
      "nombre": null,
      "descripcion": null
    },
    "titulo": "",
    "ubicacion": {
      "localidad": "",
      "provincia": "",
      "pais": "",
      "oficinas": []
    },
    "modalidad": "",
    "tipo_jornada": "",
    "tipo_contrato": "",
    "publicacion": "",
    "reclutador": {
      "nombre": "",
      "cargo": ""
    },
    "descripcion_puesto": "",
    "responsabilidades": [],
    "requisitos": {
      "formacion": [],
      "conocimientos": [],
      "experiencia_minima_años": null,
      "tecnologia_principal": ""
    },
    "perfil_deseado": "",
    "beneficios": [],
    "salario": {
      "min": null,
      "max": null,
      "moneda": "EUR",
      "tipo": ""
    },
    "contacto": {
      "email": ""
    }
  }
}

Reglas:

- Si un campo no existe, déjalo en blanco o nulo
- No inventes datos
- Devuelve ÚNICAMENTE el JSON, sin bloques de código markdown, sin \`\`\`json, sin ningún texto adicional

TEXT:
"""
${input}
"""
`;

const response = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
});

const output = response.choices[0].message.content;

fs.writeFileSync(path.resolve(__dirname, "job.json"), output);

console.log("✅ job.json generado");
