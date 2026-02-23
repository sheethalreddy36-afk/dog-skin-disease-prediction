import axios from 'axios';

const ROBOFLOW_API_KEY = import.meta.env.VITE_ROBOFLOW_API_KEY;
const ROBOFLOW_MODEL = import.meta.env.VITE_ROBOFLOW_MODEL;
// Using the endpoint provided by the user script
const ROBOFLOW_API_URL = 'https://serverless.roboflow.com';

/**
 * Converts a File object to Base64 string
 */
export const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]); // remove data:image/jpeg;base64,
        reader.onerror = error => reject(error);
    });
};

/**
 * Calls the Roboflow Inference API with a base64 encoded image
 */
export const detectDisease = async (file) => {
    try {
        const base64Image = await fileToBase64(file);

        // Roboflow Inference request
        const response = await axios({
            method: 'POST',
            url: `${ROBOFLOW_API_URL}/${ROBOFLOW_MODEL}`,
            params: {
                api_key: ROBOFLOW_API_KEY,
                confidence: 4, // 4% lower bound to grab smaller underlying detections overshadowed by "healthy"
                overlap: 30
            },
            data: base64Image,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        return response.data;
    } catch (error) {
        console.error('YOLO Detection Error:', error);
        throw error;
    }
};
