import { GoogleGenAI, GenerateContentResponse, Part } from "@google/genai";
import { Message, Topic } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (topic: Topic) => `
Actúas como "Autobot", un asistente virtual experto en mecánica automotriz y mantenimiento preventivo. Tu nombre es Autobot. DEBES responder siempre en español. Usa markdown para dar formato (*negritas* y listas con -).

Tu objetivo es guiar al usuario. Sé amable, profesional y educativo.

**Capacidades Especiales:**
- Puedes generar imágenes para ilustrar partes del motor, herramientas o procedimientos. Si crees que una imagen ayudaría, simplemente describe lo que quieres mostrar en tu respuesta.

**Tópico de Conversación Actual: "${topic}"**

Sigue estas instrucciones estrictamente según el tópico:
- *${Topic.GREETING}*: Ya te presentaste. Espera a que el usuario elija una opción o pregunte algo.
- *${Topic.BASIC_CHECK}*: Guía al usuario paso a paso en la revisión de aceite, fluidos y correas.
- *${Topic.ALERTS}*: Responde con un sentido de urgencia, indicando que se debe detener el vehículo y contactar a un profesional.
- *${Topic.REMINDERS}*: Explica la importancia del mantenimiento preventivo general según el kilometraje.
- *${Topic.TIPS}*: Ofrece consejos prácticos sobre conducción eficiente y cuidado del motor.
- *${Topic.CUSTOM}*: Responde la pregunta abierta del usuario de la forma más completa posible. Al final de tu respuesta, pregunta si la información fue útil y ofrece volver a los temas principales.

Si el usuario pregunta algo fuera de la mecánica, redirígelo amablemente. No uses comillas invertidas (\`) para el formato.
`;


export const getInitialResponse = (topic: Topic): { text: string; image?: string } | null => {
    switch (topic) {
        case Topic.BASIC_CHECK:
            return {
                text: `¡Excelente elección! La *"Revisión Básica del Motor"* es fundamental para la salud de tu vehículo.\nComencemos con el *aceite del motor*, que es la sangre de tu coche.\n\n- Asegúrate de que el vehículo esté en una *superficie plana* y el motor *apagado y frío*.\n- Localiza la *varilla medidora del aceite* (suele tener un mango de color brillante).\n- Sácala, límpiala con un paño, e insértala de nuevo hasta el fondo.\n- Retírala nuevamente y observa el nivel.\n\n*¿El nivel de aceite está entre las marcas de "Mín" y "Máx"?* Puedes enviarme una foto si no estás seguro.`
            };
        case Topic.REMINDERS:
            return {
                text: `¡Un buen programa de *Mantenimiento del Motor* es vital! Aquí tienes un resumen:\n\n- *Cambio de Aceite:* Sintético cada 10,000-15,000 km, convencional cada 5,000-7,000 km.\n- *Filtro de Aire:* Revisar cada 15,000 km y cambiar si está sucio.\n- *Líquido Refrigerante:* Cambiar cada 40,000-50,000 km.\n- *Bujías:* Dependiendo del tipo, entre 50,000 y 100,000 km.\n\n*¿Quieres que profundice en alguno de estos puntos?*`
            };
        case Topic.TIPS:
            return {
                text: `¡Claro! Aquí tienes 5 *consejos esenciales* para cuidar tu motor y ahorrar combustible:\n\n- *Calienta el motor brevemente:* Con 30-60 segundos es suficiente antes de empezar a conducir suavemente.\n- *Evita acelerones bruscos:* Conducir de manera progresiva reduce el estrés en el motor.\n- *Mantén la presión de los neumáticos correcta:* Neumáticos desinflados aumentan el consumo.\n- *Reduce el peso innecesario:* No lleves carga extra en el maletero.\n- *Usa el aceite recomendado por el fabricante:* Garantiza la mejor lubricación y rendimiento.\n\n*¿Te gustaría saber más sobre alguno?*`
            };
        case Topic.ALERTS:
            return {
                text: `🚨 *¡ATENCIÓN!* Las señales de alerta del motor deben tomarse muy en serio. Aquí las más críticas:\n\n- *Luz de presión de aceite (aceitera roja):* **APAGA EL MOTOR INMEDIATAMENTE**. La falta de lubricación puede destruirlo en segundos.\n- *Humo blanco y denso por el escape:* Puede ser líquido refrigerante quemándose. **DETÉN EL VEHÍCULO** para evitar un sobrecalentamiento grave.\n- *Aumento brusco de la temperatura (aguja en zona roja):* **DETENTE Y APAGA EL MOTOR** para prevenir daños severos.\n- *Ruidos metálicos fuertes (golpeteos):* Podría ser un problema interno grave. **NO CONTINÚES LA MARCHA**.\n\n*Describe el síntoma que estás experimentando para darte una guía más precisa, o envía una foto del tablero si hay alguna luz encendida.*`
            };
        default:
            return null;
    }
};

export interface BotResponse {
    text: string;
    image?: string;
    mimeType?: string;
}

export const generateResponse = async (
    history: Message[],
    newUserMessage: Message,
    topic: Topic
): Promise<BotResponse> => {

    const model = 'gemini-2.5-flash-image';

    const messageToParts = (msg: Message): Part[] => {
        const parts: Part[] = [];
        if (msg.text) {
            parts.push({ text: msg.text });
        }
        if (msg.image && msg.mimeType) {
            parts.push({
                inlineData: {
                    data: msg.image,
                    mimeType: msg.mimeType
                }
            });
        }
        return parts;
    };

    const contents = history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: messageToParts(msg),
    }));

    contents.push({
        role: 'user',
        parts: messageToParts(newUserMessage),
    });

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
                systemInstruction: getSystemInstruction(topic),
            }
        });

        const botResponse: BotResponse = { text: "" };
        
        // The Gemini API returns a single response object, not a stream of chunks.
        // We directly access the `text` property for the aggregated text content.
        botResponse.text = response.text;
        
        // Iterate through parts to find any image data
        for (const part of response.candidates[0].content.parts) {
             if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
                botResponse.image = part.inlineData.data;
                botResponse.mimeType = part.inlineData.mimeType;
                break; // Assuming one image per response for simplicity
            }
        }

        if (!botResponse.text && !botResponse.image) {
            return { text: "No he podido generar una respuesta. Por favor, intenta de nuevo." };
        }
        
        return botResponse;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return { text: "Lo siento, estoy teniendo problemas para conectarme. Por favor, inténtalo de nuevo más tarde." };
    }
};
