import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, DocCategory } from "../types";

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      enum: [
        DocCategory.RRHH,
        DocCategory.REQUERIMIENTOS,
        DocCategory.CITACIONES,
        DocCategory.SANCIONES,
        DocCategory.COMUNICACIONES,
        DocCategory.OTROS
      ],
      description: "Clasificación precisa del documento."
    },
    documentNumber: {
      type: Type.STRING,
      description: "El ID más importante (Expediente, Referencia, Auto). Ignora CIFs o teléfonos. 'SIN_REF' si no existe."
    },
    relevantDate: {
      type: Type.STRING,
      description: "Fecha principal del documento (DD/MM/YYYY)."
    },
    deadline: {
      type: Type.STRING,
      description: "Fecha límite estricta, plazo de respuesta o vencimiento (DD/MM/YYYY). Null si no hay plazo."
    },
    monetaryValue: {
      type: Type.STRING,
      description: "Importe económico TOTAL (Sanción, Deuda, Salario) formato '1.200,00 €'. Suma si hay varios conceptos. Null si no aplica."
    },
    priority: {
      type: Type.STRING,
      enum: ["Alta", "Media", "Baja"],
      description: "Alta: Plazos < 10 días, Sanciones, Citaciones Judiciales. Media: Requerimientos estándar. Baja: Info."
    },
    actionRequired: {
      type: Type.BOOLEAN,
      description: "True si el documento EXIGE hacer algo (pagar, contestar, ir). False si es informativo."
    },
    involvedParties: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Organismo emisor (ej: Juzgado, TGSS) y Receptor."
    },
    legalReferences: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Leyes o Artículos citados."
    },
    keyPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 puntos clave resumidos."
    },
    confidence: {
      type: Type.NUMBER,
      description: "Nivel de certeza de los datos extraídos (0-1)."
    },
    summary: {
      type: Type.STRING,
      description: "Resumen ejecutivo preciso de 2-3 líneas."
    }
  },
  required: [
    "category", "documentNumber", "confidence", "summary", 
    "involvedParties", "keyPoints", "priority", "actionRequired", "legalReferences"
  ]
};

export const analyzeDocumentWithGemini = async (imagesBase64: string[]): Promise<AnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Prepare all pages as parts
  const imageParts = imagesBase64.map(img => ({
    inlineData: { 
        mimeType: "image/jpeg", 
        data: img.split(',')[1] 
    }
  }));

  const prompt = `
    Actúa como un Auditor Legal Senior y Experto en Procesamiento de Documentos.
    Tienes acceso a las primeras páginas del documento. Correlaciona la información entre ellas.
    
    INSTRUCCIONES CRÍTICAS:
    1. **Búsqueda Profunda**: Busca fechas y cantidades en TODAS las páginas proporcionadas, no solo en la primera. A veces el total está en la última hoja.
    2. **Número de Documento**: Prioriza "Referencia", "Expediente", "Nº Procedimiento" o "Nº Acta". Usa ese número para renombrar.
    3. **Dinero**: Si encuentras varios importes, busca el "Total a Pagar" o "Importe Líquido". Si es una sanción, usa el importe total.
    4. **Fechas**: Diferencia entre "Fecha de emisión" y "Fecha de efecto/citación".
    
    Analiza con precisión forense. Devuelve JSON estricto.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          ...imageParts,
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "Eres un sistema experto en clasificación documental legal y administrativa."
      }
    });

    const textResponse = response.text;
    if (!textResponse) throw new Error("No response from Gemini");

    const parsed = JSON.parse(textResponse);
    
    const sanitizedDocNum = parsed.documentNumber.replace(/[^a-zA-Z0-9-_]/g, '_');
    const suggestedFileName = `${sanitizedDocNum}.pdf`;

    return {
      category: parsed.category as DocCategory,
      documentNumber: parsed.documentNumber,
      confidence: parsed.confidence,
      summary: parsed.summary,
      suggestedFileName,
      relevantDate: parsed.relevantDate,
      deadline: parsed.deadline,
      monetaryValue: parsed.monetaryValue,
      priority: parsed.priority,
      actionRequired: parsed.actionRequired,
      involvedParties: parsed.involvedParties || [],
      keyPoints: parsed.keyPoints || [],
      legalReferences: parsed.legalReferences || []
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};