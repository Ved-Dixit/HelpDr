import { Asset } from 'expo-asset';
import Papa from 'papaparse';

let data = [];
let isDataLoaded = false;

export const loadData = async () => {
  if (isDataLoaded && data.length > 0) {
    console.log('Returning cached data:', data.length, 'items');
    return data; // Return cached data
  }
  
  try {
    console.log('Starting data load...');
    
    // Try direct fetch approach first
    try {
      const asset = Asset.fromModule(require('../assets/data/oorep_data_complete.csv'));
      console.log('Asset created, trying direct fetch...');
      
      // Use fetch to get the asset content directly
      const response = await fetch(asset.uri);
      const csvData = await response.text();
      
      console.log('File fetched successfully, length:', csvData.length);
      
      // Parse CSV data
      return new Promise((resolve, reject) => {
        Papa.parse(csvData, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (header) => header.trim(),
          complete: (results) => {
            if (results.errors.length > 0) {
              console.warn('CSV parsing warnings:', results.errors);
            }
            
            console.log('CSV parsing complete. Rows:', results.data.length);
            
            data = results.data.filter(row => row.rubric && row.rubric.trim());
            console.log('Filtered data rows:', data.length);
            console.log('Sample data:', data.slice(0, 3));
            
            isDataLoaded = true;
            
            resolve(data);
          },
          error: (error) => {
            console.error("Error parsing CSV:", error);
            reject(error);
          }
        });
      });
      
    } catch (fetchError) {
      console.log('Direct fetch failed, trying downloadAsync...', fetchError);
      
      // Fallback to downloadAsync method
      const asset = Asset.fromModule(require('../assets/data/oorep_data_complete.csv'));
      await asset.downloadAsync();
      
      if (!asset.localUri) {
        throw new Error('Asset localUri not available after download');
      }
      
      // Since we can't use FileSystem, try fetch on localUri
      const response = await fetch(asset.localUri);
      const csvData = await response.text();
      
      console.log('File read via localUri, length:', csvData.length);
      
      return new Promise((resolve, reject) => {
        Papa.parse(csvData, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (header) => header.trim(),
          complete: (results) => {
            if (results.errors.length > 0) {
              console.warn('CSV parsing warnings:', results.errors);
            }
            
            console.log('CSV parsing complete. Rows:', results.data.length);
            
            data = results.data.filter(row => row.rubric && row.rubric.trim());
            console.log('Filtered data rows:', data.length);
            console.log('Sample data:', data.slice(0, 3));
            
            isDataLoaded = true;
            
            resolve(data);
          },
          error: (error) => {
            console.error("Error parsing CSV:", error);
            reject(error);
          }
        });
      });
    }
    
  } catch (error) {
    console.error("Error in loadData:", error);
    
    // Provide sample data so the app doesn't crash
    console.log('Loading fallback sample data...');
    data = [
      {
        rubric: "Headache, general",
        count: "25",
        remedies: "Belladonna; Bryonia Alba; Gelsemium Sempervirens; Natrium Muriaticum; Nux Vomica"
      },
      {
        rubric: "Stomach, pain",
        count: "18", 
        remedies: "Arsenicum Album; Carbo Vegetabilis; Lycopodium Clavatum; Nux Vomica; Pulsatilla Pratensis"
      },
      {
        rubric: "Fever, intermittent",
        count: "12",
        remedies: "China Officinalis; Arsenicum Album; Natrium Muriaticum; Sulphur"
      },
      {
        rubric: "Back, pain",
        count: "30",
        remedies: "Rhus Toxicodendron; Bryonia Alba; Arnica Montana; Hypericum Perforatum"
      },
      {
        rubric: "Cough, dry",
        count: "22",
        remedies: "Bryonia Alba; Phosphorus; Rumex Crispus; Spongia Tosta"
      }
    ];
    
    isDataLoaded = true;
    console.log('Sample data loaded:', data.length, 'items');
    
    return data;
  }
};

export const searchData = (query) => {
  console.log('searchData called with query:', query);
  console.log('Available data items:', data.length);
  
  if (!query || query.length < 1) {
    console.log('Query too short, returning empty array');
    return [];
  }
  
  const lowerQuery = query.toLowerCase().trim();
  console.log('Searching for:', lowerQuery);
  
  // Simple but effective search
  const results = data.filter(item => {
    if (!item) return false;
    
    // Search in rubric (symptom/condition)
    const rubricMatch = item.rubric && item.rubric.toLowerCase().includes(lowerQuery);
    
    // Search in remedies
    const remediesMatch = item.remedies && item.remedies.toLowerCase().includes(lowerQuery);
    
    return rubricMatch || remediesMatch;
  }).slice(0, 50); // Limit to 50 results
  
  console.log('Search results:', results.length, 'items found');
  if (results.length > 0) {
    console.log('First result:', results[0].rubric);
  }
  
  return results;
};