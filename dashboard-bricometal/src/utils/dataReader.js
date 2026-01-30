import Papa from 'papaparse';

export const loadCSV = async (filePath, options = {}) => {
    try {
        const response = await fetch(filePath);
        const reader = response.body.getReader();
        const result = await reader.read();
        const decoder = new TextDecoder('utf-8');
        const csv = decoder.decode(result.value);

        return new Promise((resolve, reject) => {
            Papa.parse(csv, {
                header: true,
                dynamicTyping: true,
                skipEmptyLines: true,
                ...options,
                complete: (results) => {
                    resolve(results.data);
                },
                error: (error) => {
                    reject(error);
                }
            });
        });
    } catch (error) {
        console.error("Error loading CSV:", error);
        return [];
    }
};

export const formatNumber = (num) => {
    return new Intl.NumberFormat('fr-FR').format(num);
};

export const formatCurrency = (num) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(num);
};
