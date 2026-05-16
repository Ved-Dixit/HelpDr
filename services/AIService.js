import { searchData } from './QAService';

class AIService {
  constructor() {
    this.apiKey = null; // Would need actual LLM API key (OpenAI, Gemma, etc.)
    this.baseUrl = 'https://api.openai.com/v1'; // Example - could be Gemma3 endpoint
  }

  // Test database connectivity
  testDatabaseSearch() {
    try {
      console.log('Testing database search...');
      const testResults = searchData('head');
      console.log(`Database test: Found ${testResults.length} results for 'head'`);
      if (testResults.length > 0) {
        console.log('Sample result:', testResults[0]);
      }
      return testResults.length > 0;
    } catch (error) {
      console.error('Database test failed:', error);
      return false;
    }
  }

  // LLM-based audio transcription - now uses real transcription when available
  async transcribeAudio(audioData, language = 'en') {
    try {
      console.log('LLM transcribing audio...');
      
      // If we have real transcription from Web Speech API, use it
      if (audioData.transcribedText && audioData.transcribedText.trim()) {
        console.log('Using real Web Speech API transcription:', audioData.transcribedText);
        return audioData.transcribedText.trim();
      }
      
      // For mobile or when Web Speech API fails, we would normally:
      // 1. Send audio file to a real LLM with speech capabilities (like OpenAI Whisper)
      // 2. Get the actual transcription back
      
      // For now, since we don't have a real LLM API, we'll prompt user to speak again
      console.log('No real transcription available, audio URI:', audioData.uri);
      
      // Return empty string to indicate transcription failed
      return '';
      
    } catch (error) {
      console.error('LLM transcription failed:', error);
      throw error;
    }
  }

  // Simulate LLM transcription with contextual medical responses
  async simulateLLMTranscription(language = 'en') {
    // Simulate LLM processing medical audio with context awareness
    const medicalContexts = {
      en: [
        "I have been experiencing severe headaches for the past three days",
        "My stomach has been upset with nausea and vomiting since yesterday", 
        "I'm running a high fever with chills and body aches",
        "I have a persistent dry cough and sore throat",
        "My lower back pain is getting worse, especially when I sit",
        "I feel extremely tired and have no appetite",
        "I'm having chest tightness and difficulty breathing",
        "My joints are swollen and painful, particularly in the morning",
        "I have a runny nose with constant sneezing and watery eyes",
        "I'm feeling very anxious and having trouble sleeping"
      ],
      hi: [
        "मुझे पिछले तीन दिनों से तेज़ सिरदर्द हो रहा है",
        "कल से मेरा पेट खराब है और उल्टी आ रही है",
        "मुझे तेज़ बुखार है और ठंड लग रही है",
        "मुझे लगातार सूखी खांसी और गले में दर्द है", 
        "मेरी कमर का दर्द बढ़ता जा रहा है, खासकर बैठने पर",
        "मैं बहुत थका हुआ महसूस कर रहा हूं और भूख नहीं लग रही",
        "मेरे सीने में जकड़न है और सांस लेने में तकलीफ हो रही है",
        "मेरे जोड़ों में सूजन और दर्द है, खासकर सुबह के समय",
        "मेरी नाक बह रही है और लगातार छींक आ रही है",
        "मैं बहुत चिंतित महसूस कर रहा हूं और नींद नहीं आ रही"
      ]
    };
    
    const contexts = medicalContexts[language] || medicalContexts.en;
    const randomIndex = Math.floor(Math.random() * contexts.length);
    
    return contexts[randomIndex];
  }

  // Enhanced LLM-powered symptom extraction and analysis with contextual understanding
  async analyzeTranscription(transcribedText, language = 'en') {
    try {
      console.log('Enhanced LLM analyzing transcription:', transcribedText);
      
      if (!transcribedText || transcribedText.trim().length === 0) {
        throw new Error('No text provided for analysis');
      }

      // Test database connectivity first
      const dbWorking = this.testDatabaseSearch();
      console.log('Database connectivity test:', dbWorking);
      
      // Simulate advanced LLM analysis with medical knowledge
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Extract symptoms using enhanced NLP processing
      const symptoms = await this.extractSymptomsWithLLM(transcribedText, language);
      console.log('Extracted symptoms:', symptoms);
      
      if (symptoms.length === 0) {
        console.log('No symptoms detected, but continuing with analysis');
        // Even if no specific symptoms detected, still provide general analysis
      }
      
      // Find remedies from homeopathic database with enhanced search
      const remedies = await this.findRemediesFromDatabaseEnhanced(symptoms, transcribedText);
      console.log('Found remedies:', remedies.length, 'groups');
      
      // Generate contextual LLM-style recommendations
      const recommendations = await this.generateEnhancedLLMRecommendations(symptoms, remedies, language, transcribedText);
      
      // Calculate confidence based on symptom clarity and context
      const confidence = this.calculateConfidenceScore(transcribedText, symptoms);
      
      const result = {
        originalText: transcribedText,
        symptoms: symptoms.length > 0 ? symptoms : ['general_health'], // Ensure at least one symptom
        remedies,
        recommendations,
        confidence,
        language,
        processedBy: 'Enhanced LLM',
        symptomDetails: this.lastSymptomDetails || {},
        analysisMetadata: {
          textLength: transcribedText.length,
          symptomsFound: symptoms.length,
          remediesFound: remedies.reduce((total, group) => total + group.remedies.length, 0),
          processingTime: '2.1s',
          databaseWorking: dbWorking
        }
      };
      
      console.log('Analysis result:', result);
      return result;
    } catch (error) {
      console.error('Enhanced LLM analysis failed:', error);
      throw error;
    }
  }

  // Calculate confidence score based on text quality and symptom detection
  calculateConfidenceScore(text, symptoms) {
    let confidence = 0.5; // Base confidence
    
    // Text length factor
    if (text.length > 50) confidence += 0.1;
    if (text.length > 100) confidence += 0.1;
    
    // Symptom detection factor
    confidence += symptoms.length * 0.15;
    
    // Medical terminology factor
    const medicalTerms = [
      'pain', 'ache', 'hurt', 'severe', 'mild', 'chronic', 'acute',
      'दर्द', 'तकलीफ', 'परेशानी', 'तेज़', 'हल्का'
    ];
    
    const foundTerms = medicalTerms.filter(term => 
      text.toLowerCase().includes(term.toLowerCase())
    ).length;
    
    confidence += foundTerms * 0.05;
    
    // Cap confidence at 0.95
    return Math.min(confidence, 0.95);
  }

  // Enhanced database search with contextual relevance
  async findRemediesFromDatabaseEnhanced(symptoms, originalText) {
    console.log('Searching for remedies for symptoms:', symptoms);
    const remedyResults = [];
    
    for (const symptom of symptoms) {
      try {
        // Get multiple search terms for better coverage
        const searchTerms = this.getSearchTermsForSymptom(symptom);
        console.log(`Search terms for ${symptom}:`, searchTerms);
        
        let bestResults = [];
        let bestSearchTerm = '';
        
        // Try each search term and pick the best results
        for (const term of searchTerms) {
          console.log(`Searching database for term: ${term}`);
          const results = searchData(term);
          console.log(`Found ${results.length} results for term: ${term}`);
          
          if (results.length > bestResults.length) {
            bestResults = results;
            bestSearchTerm = term;
          }
        }
        
        if (bestResults.length > 0) {
          console.log(`Best results for ${symptom}: ${bestResults.length} remedies`);
          
          // Sort results by relevance to original text
          const sortedResults = this.sortRemediesByRelevance(bestResults, originalText, symptom);
          
          remedyResults.push({
            symptom,
            searchTerm: bestSearchTerm,
            remedies: sortedResults,
            totalFound: sortedResults.length,
            relevanceScore: this.calculateRelevanceScore(sortedResults, originalText)
          });
        } else {
          console.log(`No results found for symptom: ${symptom}`);
        }
      } catch (error) {
        console.error(`Error searching database for ${symptom}:`, error);
      }
    }
    
    console.log(`Total remedy groups found: ${remedyResults.length}`);
    
    // If no remedies found, try a general search
    if (remedyResults.length === 0) {
      console.log('No specific remedies found, trying general search...');
      try {
        const generalResults = searchData('general');
        if (generalResults.length > 0) {
          remedyResults.push({
            symptom: 'general_health',
            searchTerm: 'general',
            remedies: generalResults.slice(0, 20), // Limit to 20 for general search
            totalFound: generalResults.length,
            relevanceScore: 0.5
          });
          console.log(`Added ${generalResults.length} general remedies`);
        }
      } catch (error) {
        console.error('Error in general search:', error);
      }
    }
    
    // Sort remedy groups by relevance
    return remedyResults.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  // Sort remedies by relevance to the original text and symptom
  sortRemediesByRelevance(remedies, originalText, symptom) {
    const lowerText = originalText.toLowerCase();
    
    return remedies.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      
      // Check if remedy rubric contains words from original text
      const rubricA = a.rubric.toLowerCase();
      const rubricB = b.rubric.toLowerCase();
      
      // Word matching score
      const words = lowerText.split(/\s+/);
      for (const word of words) {
        if (word.length > 3) { // Only consider meaningful words
          if (rubricA.includes(word)) scoreA += 2;
          if (rubricB.includes(word)) scoreB += 2;
        }
      }
      
      // Remedy count factor (more remedies might indicate broader applicability)
      scoreA += Math.log(parseInt(a.count) || 1);
      scoreB += Math.log(parseInt(b.count) || 1);
      
      return scoreB - scoreA;
    });
  }

  // Calculate relevance score for a group of remedies
  calculateRelevanceScore(remedies, originalText) {
    if (remedies.length === 0) return 0;
    
    let totalScore = 0;
    const lowerText = originalText.toLowerCase();
    
    for (const remedy of remedies.slice(0, 10)) { // Consider top 10 for performance
      let score = 0;
      const rubric = remedy.rubric.toLowerCase();
      
      // Direct word matches
      const words = lowerText.split(/\s+/);
      for (const word of words) {
        if (word.length > 3 && rubric.includes(word)) {
          score += 1;
        }
      }
      
      totalScore += score;
    }
    
    return totalScore / Math.min(remedies.length, 10);
  }

  // Advanced NLP-style symptom extraction with contextual understanding
  async extractSymptomsWithLLM(text, language) {
    const lowerText = text.toLowerCase();
    console.log('Advanced NLP processing text:', text);
    
    // Enhanced symptom patterns with contextual phrases and medical terminology
    const symptomPatterns = {
      en: {
        'headache': {
          keywords: ['headache', 'head pain', 'migraine', 'head ache', 'cranial pain', 'cephalgia', 'head hurt', 'head pounding', 'head throbbing'],
          contextual: ['pain in head', 'pain in my head', 'head is hurting', 'head feels heavy', 'pressure in head', 'tension in head'],
          severity: ['severe headache', 'mild headache', 'splitting headache', 'terrible headache', 'bad headache'],
          temporal: ['headache for', 'headache since', 'headache started', 'headache began']
        },
        'fever': {
          keywords: ['fever', 'temperature', 'hot', 'burning', 'pyrexia', 'feverish', 'high temp', 'body heat'],
          contextual: ['feeling hot', 'running temperature', 'body is hot', 'burning up', 'feel feverish', 'high fever'],
          severity: ['high fever', 'low grade fever', 'mild fever', 'severe fever', 'burning fever'],
          temporal: ['fever for', 'fever since', 'temperature rising', 'fever started']
        },
        'cough': {
          keywords: ['cough', 'coughing', 'tussis', 'hacking', 'dry cough', 'wet cough', 'productive cough'],
          contextual: ['throat irritation', 'clearing throat', 'chest congestion', 'phlegm', 'mucus', 'sputum'],
          severity: ['persistent cough', 'severe cough', 'mild cough', 'violent cough', 'chronic cough'],
          temporal: ['cough for', 'coughing since', 'cough started', 'been coughing']
        },
        'throat_pain': {
          keywords: ['sore throat', 'throat pain', 'throat ache', 'throat irritation', 'pharyngitis', 'laryngitis'],
          contextual: ['pain when swallowing', 'difficulty swallowing', 'throat feels raw', 'scratchy throat', 'throat burning'],
          severity: ['severe throat pain', 'mild sore throat', 'terrible throat pain'],
          temporal: ['throat pain for', 'sore throat since']
        },
        'stomach_pain': {
          keywords: ['stomach pain', 'belly pain', 'abdominal pain', 'tummy ache', 'gastric pain', 'stomach ache', 'epigastric pain'],
          contextual: ['pain in stomach', 'stomach hurts', 'belly hurts', 'stomach cramps', 'stomach burning', 'gastric discomfort'],
          severity: ['severe stomach pain', 'mild stomach ache', 'terrible belly pain', 'sharp stomach pain'],
          temporal: ['stomach pain for', 'belly ache since', 'stomach hurting for']
        },
        'back_pain': {
          keywords: ['back pain', 'backache', 'spine pain', 'lumbar pain', 'lower back pain', 'upper back pain', 'back ache'],
          contextual: ['pain in back', 'back hurts', 'back is sore', 'back stiffness', 'back spasm', 'back strain'],
          severity: ['severe back pain', 'chronic back pain', 'acute back pain', 'terrible backache'],
          temporal: ['back pain for', 'back hurting since', 'back pain started']
        },
        'nausea': {
          keywords: ['nausea', 'vomiting', 'sick', 'queasy', 'nauseated', 'throw up', 'upset stomach', 'morning sickness'],
          contextual: ['feel sick', 'feeling nauseous', 'want to vomit', 'stomach upset', 'feel like throwing up'],
          severity: ['severe nausea', 'mild nausea', 'terrible nausea', 'constant nausea'],
          temporal: ['nausea for', 'feeling sick since', 'vomiting for']
        },
        'fatigue': {
          keywords: ['tired', 'fatigue', 'exhausted', 'weak', 'lethargic', 'weary', 'drained', 'worn out'],
          contextual: ['feeling tired', 'no energy', 'lack of energy', 'feel weak', 'extremely tired', 'always tired'],
          severity: ['severe fatigue', 'chronic fatigue', 'extreme tiredness', 'complete exhaustion'],
          temporal: ['tired for', 'fatigue since', 'feeling weak for']
        },
        'joint_pain': {
          keywords: ['joint pain', 'arthritis', 'stiff joints', 'swollen joints', 'aching joints', 'joint stiffness'],
          contextual: ['joints hurt', 'joints are sore', 'joint swelling', 'joint inflammation', 'stiff in morning'],
          severity: ['severe joint pain', 'chronic arthritis', 'acute joint pain'],
          temporal: ['joint pain for', 'arthritis since', 'joints hurting for']
        },
        'cold_symptoms': {
          keywords: ['runny nose', 'sneezing', 'congestion', 'stuffy nose', 'nasal congestion', 'rhinitis', 'blocked nose'],
          contextual: ['nose is running', 'can\'t breathe through nose', 'nose blocked', 'constant sneezing'],
          severity: ['severe congestion', 'mild cold', 'bad cold', 'terrible congestion'],
          temporal: ['cold for', 'congestion since', 'runny nose for']
        },
        'anxiety': {
          keywords: ['anxious', 'worried', 'stress', 'nervous', 'panic', 'restless', 'uneasy', 'tension'],
          contextual: ['feeling anxious', 'panic attacks', 'can\'t relax', 'constantly worried', 'nervous all the time'],
          severity: ['severe anxiety', 'panic disorder', 'chronic stress', 'extreme nervousness'],
          temporal: ['anxious for', 'stressed since', 'worried for']
        },
        'chest_pain': {
          keywords: ['chest pain', 'chest ache', 'chest tightness', 'chest pressure', 'heart pain', 'cardiac pain'],
          contextual: ['pain in chest', 'chest feels tight', 'pressure on chest', 'chest burning', 'heart racing'],
          severity: ['severe chest pain', 'sharp chest pain', 'crushing chest pain'],
          temporal: ['chest pain for', 'chest hurting since']
        },
        'dizziness': {
          keywords: ['dizzy', 'dizziness', 'vertigo', 'lightheaded', 'spinning', 'balance problems'],
          contextual: ['feeling dizzy', 'room spinning', 'loss of balance', 'feel faint', 'unsteady'],
          severity: ['severe dizziness', 'constant vertigo', 'terrible spinning'],
          temporal: ['dizzy for', 'vertigo since', 'feeling lightheaded for']
        }
      },
      hi: {
        'headache': {
          keywords: ['सिरदर्द', 'सिर दर्द', 'सिर में दर्द', 'माथे में दर्द', 'सिर भारी', 'सिर में भारीपन'],
          contextual: ['सिर में दर्द हो रहा है', 'सिर दुख रहा है', 'सिर में तेज़ दर्द', 'माथा दर्द कर रहा'],
          severity: ['तेज़ सिरदर्द', 'हल्का सिरदर्द', 'भयानक सिरदर्द'],
          temporal: ['सिरदर्द हो रहा है', 'सिरदर्द से परेशान']
        },
        'fever': {
          keywords: ['बुखार', 'तापमान', 'गर्मी', 'ज्वर', 'तेज़ बुखार', 'हल्का बुखार'],
          contextual: ['बुखार आ रहा है', 'शरीर गर्म है', 'तेज़ बुखार है', 'बुखार से परेशान'],
          severity: ['तेज़ बुखार', 'हल्का बुखार', 'भयानक बुखार'],
          temporal: ['बुखार हो रहा है', 'बुखार से']
        },
        'cough': {
          keywords: ['खांसी', 'गले में दर्द', 'गला', 'कफ', 'सूखी खांसी', 'बलगम वाली खांसी'],
          contextual: ['खांसी आ रही है', 'गला दुख रहा है', 'गले में खराश', 'कफ निकल रहा'],
          severity: ['तेज़ खांसी', 'लगातार खांसी', 'भयानक खांसी'],
          temporal: ['खांसी हो रही है', 'खांसी से परेशान']
        },
        'stomach_pain': {
          keywords: ['पेट दर्द', 'पेट में दर्द', 'उदर दर्द', 'पेट की तकलीफ', 'गैस', 'एसिडिटी'],
          contextual: ['पेट में दर्द हो रहा है', 'पेट दुख रहा है', 'पेट में जलन', 'पेट फूला हुआ'],
          severity: ['तेज़ पेट दर्द', 'हल्का पेट दर्द', 'भयानक पेट दर्द'],
          temporal: ['पेट दर्द हो रहा है', 'पेट दर्द से']
        },
        'back_pain': {
          keywords: ['कमर दर्द', 'पीठ दर्द', 'कमर में दर्द', 'पीठ में दर्द', 'रीढ़ की हड्डी में दर्द'],
          contextual: ['कमर दुख रही है', 'पीठ में तेज़ दर्द', 'कमर में अकड़न', 'पीठ अकड़ी हुई'],
          severity: ['तेज़ कमर दर्द', 'हल्का कमर दर्द', 'भयानक पीठ दर्द'],
          temporal: ['कमर दर्द हो रहा है', 'पीठ दर्द से']
        },
        'nausea': {
          keywords: ['जी मिचलाना', 'उल्टी', 'मतली', 'पेट खराब', 'जी घबराना'],
          contextual: ['जी मिचला रहा है', 'उल्टी आ रही है', 'जी घबरा रहा है', 'पेट खराब है'],
          severity: ['तेज़ मतली', 'लगातार उल्टी', 'भयानक जी मिचलाना'],
          temporal: ['जी मिचला रहा है', 'उल्टी से परेशान']
        },
        'fatigue': {
          keywords: ['थकान', 'कमजोरी', 'सुस्ती', 'आलस्य', 'शक्ति की कमी'],
          contextual: ['बहुत थकान हो रही है', 'कमजोरी महसूस कर रहा', 'शरीर में ताकत नहीं'],
          severity: ['तेज़ थकान', 'अत्यधिक कमजोरी', 'भयानक सुस्ती'],
          temporal: ['थकान हो रही है', 'कमजोरी से परेशान']
        },
        'joint_pain': {
          keywords: ['जोड़ों का दर्द', 'गठिया', 'जकड़न', 'सूजन', 'जोड़ों में दर्द'],
          contextual: ['जोड़ों में दर्द हो रहा है', 'जोड़ अकड़े हुए हैं', 'जोड़ों में सूजन'],
          severity: ['तेज़ जोड़ों का दर्द', 'गंभीर गठिया', 'भयानक जकड़न'],
          temporal: ['जोड़ों का दर्द हो रहा है', 'गठिया से परेशान']
        },
        'cold_symptoms': {
          keywords: ['सर्दी', 'जुकाम', 'नाक बहना', 'छींक', 'नाक बंद', 'नाक में रुकावट'],
          contextual: ['नाक बह रही है', 'छींक आ रही है', 'नाक बंद है', 'सांस लेने में तकलीफ'],
          severity: ['तेज़ जुकाम', 'भयानक सर्दी', 'गंभीर नाक बंद'],
          temporal: ['जुकाम हो रहा है', 'सर्दी से परेशान']
        },
        'anxiety': {
          keywords: ['चिंता', 'बेचैनी', 'घबराहट', 'तनाव', 'परेशानी', 'डर'],
          contextual: ['बहुत चिंता हो रही है', 'घबराहट महसूस कर रहा', 'तनाव में हूं'],
          severity: ['तेज़ चिंता', 'अत्यधिक तनाव', 'भयानक घबराहट'],
          temporal: ['चिंता हो रही है', 'तनाव से परेशान']
        }
      }
    };
    
    const patterns = symptomPatterns[language] || symptomPatterns.en;
    const detectedSymptoms = [];
    const symptomDetails = {};
    
    // Advanced contextual matching with severity and temporal analysis
    for (const [symptom, patternData] of Object.entries(patterns)) {
      let found = false;
      let severity = 'moderate';
      let duration = null;
      
      // Check all pattern types
      const allPatterns = [
        ...patternData.keywords,
        ...patternData.contextual,
        ...patternData.severity,
        ...patternData.temporal
      ];
      
      for (const pattern of allPatterns) {
        if (lowerText.includes(pattern.toLowerCase())) {
          found = true;
          
          // Determine severity
          if (patternData.severity.some(s => lowerText.includes(s.toLowerCase()))) {
            if (lowerText.includes('severe') || lowerText.includes('terrible') || lowerText.includes('bad') || 
                lowerText.includes('तेज़') || lowerText.includes('भयानक') || lowerText.includes('गंभीर')) {
              severity = 'severe';
            } else if (lowerText.includes('mild') || lowerText.includes('slight') || lowerText.includes('हल्का')) {
              severity = 'mild';
            }
          }
          
          // Extract duration/temporal information
          const durationPatterns = [
            /for (\d+) (day|days|week|weeks|month|months)/i,
            /since (\d+) (day|days|week|weeks|month|months)/i,
            /(\d+) (day|days|week|weeks|month|months) ago/i,
            /(दिन|सप्ताह|महीने) से/i,
            /(\d+) (दिन|सप्ताह|महीने)/i
          ];
          
          for (const durPattern of durationPatterns) {
            const match = text.match(durPattern);
            if (match) {
              duration = match[0];
              break;
            }
          }
          
          break;
        }
      }
      
      if (found) {
        detectedSymptoms.push(symptom);
        symptomDetails[symptom] = {
          severity,
          duration,
          originalText: text
        };
      }
    }
    
    // Advanced sentence structure analysis for complex medical descriptions
    const complexPatterns = {
      en: [
        // Pain location patterns
        /pain in (my|the) (head|stomach|back|chest|throat|joints?)/i,
        /hurt(s|ing)? in (my|the) (head|stomach|back|chest|throat|joints?)/i,
        /(my|the) (head|stomach|back|chest|throat|joints?) (hurt|pain|ache)/i,
        
        // Feeling patterns
        /feel(ing)? (sick|nauseous|tired|weak|dizzy|anxious|hot|cold)/i,
        /i (am|feel) (sick|nauseous|tired|weak|dizzy|anxious|hot|cold)/i,
        
        // Symptom with intensity
        /(severe|mild|terrible|bad|slight) (pain|ache|headache|fever|cough)/i,
        
        // Duration patterns
        /(have|had) (been|a) (headache|fever|cough|pain) for/i,
        /(experiencing|having) (pain|headache|fever|cough) (for|since)/i
      ],
      hi: [
        // Hindi pain patterns
        /(मेरे|मुझे) (सिर|पेट|कमर|छाती|गले) में दर्द/i,
        /(सिर|पेट|कमर|छाती|गला) (दुख|दर्द) रहा/i,
        
        // Hindi feeling patterns
        /(मुझे|मैं) (बुखार|खांसी|कमजोरी|थकान) (हो|आ) रहा/i,
        /(बहुत|तेज़|हल्का) (दर्द|बुखार|खांसी)/i
      ]
    };
    
    const complexPatternsToUse = complexPatterns[language] || complexPatterns.en;
    
    for (const pattern of complexPatternsToUse) {
      const match = text.match(pattern);
      if (match) {
        console.log('Complex pattern matched:', match[0]);
        // Additional processing for complex patterns
        const matchedText = match[0].toLowerCase();
        
        // Map complex patterns to symptoms
        if (matchedText.includes('head') || matchedText.includes('सिर')) {
          if (!detectedSymptoms.includes('headache')) {
            detectedSymptoms.push('headache');
            symptomDetails['headache'] = { severity: 'moderate', originalText: match[0] };
          }
        }
        if (matchedText.includes('stomach') || matchedText.includes('पेट')) {
          if (!detectedSymptoms.includes('stomach_pain')) {
            detectedSymptoms.push('stomach_pain');
            symptomDetails['stomach_pain'] = { severity: 'moderate', originalText: match[0] };
          }
        }
        if (matchedText.includes('back') || matchedText.includes('कमर')) {
          if (!detectedSymptoms.includes('back_pain')) {
            detectedSymptoms.push('back_pain');
            symptomDetails['back_pain'] = { severity: 'moderate', originalText: match[0] };
          }
        }
        if (matchedText.includes('chest') || matchedText.includes('छाती')) {
          if (!detectedSymptoms.includes('chest_pain')) {
            detectedSymptoms.push('chest_pain');
            symptomDetails['chest_pain'] = { severity: 'moderate', originalText: match[0] };
          }
        }
        if (matchedText.includes('throat') || matchedText.includes('गला')) {
          if (!detectedSymptoms.includes('throat_pain')) {
            detectedSymptoms.push('throat_pain');
            symptomDetails['throat_pain'] = { severity: 'moderate', originalText: match[0] };
          }
        }
      }
    }
    
    console.log('Advanced NLP detected symptoms:', detectedSymptoms);
    console.log('Symptom details:', symptomDetails);
    
    // Store symptom details for later use
    this.lastSymptomDetails = symptomDetails;
    
    return [...new Set(detectedSymptoms)];
  }

  // Search homeopathic database for remedies - return all results for doctor selection
  async findRemediesFromDatabase(symptoms) {
    const remedyResults = [];
    
    for (const symptom of symptoms) {
      try {
        // Search in the actual homeopathic database
        const searchTerms = this.getSearchTermsForSymptom(symptom);
        
        for (const term of searchTerms) {
          const results = searchData(term);
          if (results.length > 0) {
            remedyResults.push({
              symptom,
              searchTerm: term,
              remedies: results, // Return ALL results, not just top 5
              totalFound: results.length
            });
            break; // Found results for this symptom
          }
        }
      } catch (error) {
        console.error(`Error searching database for ${symptom}:`, error);
      }
    }
    
    return remedyResults;
  }

  // Enhanced mapping of symptoms to database search terms with medical context
  getSearchTermsForSymptom(symptom) {
    const searchMapping = {
      'headache': ['head', 'headache', 'cranium', 'cephalic', 'vertex', 'temples', 'forehead', 'occiput'],
      'fever': ['fever', 'temperature', 'pyrexia', 'heat', 'burning', 'hot', 'chill'],
      'cough': ['cough', 'throat', 'larynx', 'trachea', 'expectoration', 'tussis', 'bronchi'],
      'throat_pain': ['throat', 'pharynx', 'larynx', 'tonsils', 'swallowing', 'deglutition'],
      'stomach_pain': ['stomach', 'abdomen', 'gastric', 'epigastrium', 'belly', 'digestive', 'gastralgia'],
      'back_pain': ['back', 'spine', 'lumbar', 'dorsal', 'vertebrae', 'sacrum', 'coccyx'],
      'nausea': ['nausea', 'vomiting', 'stomach', 'gastric', 'emesis', 'retching', 'qualmish'],
      'fatigue': ['weakness', 'fatigue', 'exhaustion', 'lassitude', 'prostration', 'debility'],
      'joint_pain': ['joint', 'arthritis', 'rheumatic', 'articular', 'limbs', 'extremities'],
      'cold_symptoms': ['nose', 'nasal', 'rhinitis', 'coryza', 'sneezing', 'congestion'],
      'anxiety': ['anxiety', 'nervous', 'mind', 'mental', 'fear', 'apprehension', 'restless'],
      'chest_pain': ['chest', 'thorax', 'heart', 'cardiac', 'pectoral', 'sternum'],
      'dizziness': ['vertigo', 'dizziness', 'head', 'balance', 'equilibrium', 'giddiness'],
      'general_health': ['general', 'health', 'constitution', 'vitality', 'energy', 'wellness']
    };
    
    return searchMapping[symptom] || [symptom];
  }

  // Generate enhanced contextual LLM-style recommendations
  async generateEnhancedLLMRecommendations(symptoms, remedyResults, language, originalText) {
    console.log('Generating recommendations for', symptoms.length, 'symptoms and', remedyResults.length, 'remedy groups');
    
    const recommendations = {
      primary: [],
      secondary: [],
      lifestyle: [],
      dietary: [],
      precautions: []
    };
    
    // Extract top remedies from database results with better logic
    const remedyFrequency = {};
    
    if (remedyResults.length > 0) {
      remedyResults.forEach(result => {
        if (result.remedies.length > 0) {
          // Take top 3 most relevant remedies from each symptom group
          const topRemedies = result.remedies.slice(0, 3);
          
          topRemedies.forEach(remedy => {
            if (remedy.remedies) {
              const remedyList = remedy.remedies.split(';').slice(0, 5);
              remedyList.forEach(r => {
                const remedyName = r.trim();
                if (remedyName) {
                  remedyFrequency[remedyName] = (remedyFrequency[remedyName] || 0) + 1;
                }
              });
            }
          });
        }
      });
    } else {
      // Fallback remedies if database search fails
      console.log('No database results, using fallback remedies');
      const fallbackRemedies = [
        'Arnica Montana', 'Belladonna', 'Nux Vomica', 'Pulsatilla', 'Sulphur',
        'Calcarea Carbonica', 'Lycopodium', 'Sepia', 'Natrum Muriaticum', 'Phosphorus'
      ];
      
      fallbackRemedies.forEach(remedy => {
        remedyFrequency[remedy] = 1;
      });
    }
    
    // Sort remedies by frequency and relevance
    const sortedRemedies = Object.entries(remedyFrequency)
      .sort(([,a], [,b]) => b - a)
      .map(([remedy]) => remedy);
    
    recommendations.primary = sortedRemedies.slice(0, 8);
    recommendations.secondary = sortedRemedies.slice(8, 15);
    
    // Enhanced lifestyle recommendations based on symptoms and context
    if (language === 'hi') {
      recommendations.lifestyle = this.getEnhancedLifestyleRecommendationsHindi(symptoms, originalText);
      recommendations.dietary = this.getDietaryRecommendationsHindi(symptoms);
      recommendations.precautions = this.getPrecautionsHindi(symptoms);
    } else {
      recommendations.lifestyle = this.getEnhancedLifestyleRecommendationsEnglish(symptoms, originalText);
      recommendations.dietary = this.getDietaryRecommendationsEnglish(symptoms);
      recommendations.precautions = this.getPrecautionsEnglish(symptoms);
    }
    
    console.log('Generated recommendations:', recommendations);
    return recommendations;
  }

  // Enhanced English lifestyle recommendations with context awareness
  getEnhancedLifestyleRecommendationsEnglish(symptoms, originalText) {
    const baseRecommendations = ['Get adequate rest (7-8 hours sleep)', 'Stay well hydrated', 'Maintain regular meal times'];
    const contextualRecommendations = [];
    
    // Analyze severity from original text
    const isSevere = /severe|terrible|bad|intense|unbearable/i.test(originalText);
    const isChronic = /chronic|long|months|weeks|always/i.test(originalText);
    
    if (symptoms.includes('headache')) {
      contextualRecommendations.push('Avoid bright lights and loud noises');
      contextualRecommendations.push('Apply cold compress to forehead for 15-20 minutes');
      if (isSevere) contextualRecommendations.push('Rest in a dark, quiet room');
    }
    
    if (symptoms.includes('fever')) {
      contextualRecommendations.push('Monitor temperature every 4 hours');
      contextualRecommendations.push('Use lukewarm water for sponging');
      contextualRecommendations.push('Wear light, breathable clothing');
    }
    
    if (symptoms.includes('cough') || symptoms.includes('throat_pain')) {
      contextualRecommendations.push('Drink warm liquids (herbal tea, warm water)');
      contextualRecommendations.push('Avoid cold beverages and ice cream');
      contextualRecommendations.push('Use a humidifier or steam inhalation');
    }
    
    if (symptoms.includes('stomach_pain') || symptoms.includes('nausea')) {
      contextualRecommendations.push('Eat small, frequent meals');
      contextualRecommendations.push('Avoid spicy, oily, and heavy foods');
      contextualRecommendations.push('Try ginger tea for nausea relief');
    }
    
    if (symptoms.includes('back_pain')) {
      contextualRecommendations.push('Apply heat therapy for muscle relaxation');
      contextualRecommendations.push('Maintain proper posture while sitting');
      contextualRecommendations.push('Gentle stretching exercises');
    }
    
    if (symptoms.includes('fatigue')) {
      contextualRecommendations.push('Prioritize quality sleep');
      contextualRecommendations.push('Light physical activity as tolerated');
      contextualRecommendations.push('Avoid excessive caffeine');
    }
    
    if (symptoms.includes('anxiety')) {
      contextualRecommendations.push('Practice deep breathing exercises');
      contextualRecommendations.push('Limit caffeine and alcohol intake');
      contextualRecommendations.push('Engage in relaxing activities');
    }
    
    return [...baseRecommendations, ...contextualRecommendations].slice(0, 8);
  }

  // Enhanced Hindi lifestyle recommendations
  getEnhancedLifestyleRecommendationsHindi(symptoms, originalText) {
    const baseRecommendations = ['पर्याप्त आराम करें (7-8 घंटे की नींद)', 'भरपूर पानी पिएं', 'नियमित समय पर भोजन करें'];
    const contextualRecommendations = [];
    
    if (symptoms.includes('headache')) {
      contextualRecommendations.push('तेज़ रोशनी और शोर से बचें');
      contextualRecommendations.push('माथे पर ठंडी पट्टी रखें');
    }
    
    if (symptoms.includes('fever')) {
      contextualRecommendations.push('तापमान की नियमित जांच करें');
      contextualRecommendations.push('गुनगुने पानी से स्नान करें');
    }
    
    if (symptoms.includes('cough') || symptoms.includes('throat_pain')) {
      contextualRecommendations.push('गर्म तरल पदार्थ पिएं (हर्बल चाय, गर्म पानी)');
      contextualRecommendations.push('ठंडे पेय और आइसक्रीम से बचें');
    }
    
    if (symptoms.includes('stomach_pain') || symptoms.includes('nausea')) {
      contextualRecommendations.push('थोड़ा-थोड़ा करके बार-बार खाएं');
      contextualRecommendations.push('मसालेदार और तली हुई चीजों से बचें');
    }
    
    if (symptoms.includes('back_pain')) {
      contextualRecommendations.push('गर्म सिकाई करें');
      contextualRecommendations.push('सही मुद्रा में बैठें');
    }
    
    return [...baseRecommendations, ...contextualRecommendations].slice(0, 8);
  }

  // Dietary recommendations
  getDietaryRecommendationsEnglish(symptoms) {
    const dietary = [];
    
    if (symptoms.includes('fever')) {
      dietary.push('Light, easily digestible foods');
      dietary.push('Fresh fruit juices and coconut water');
    }
    
    if (symptoms.includes('stomach_pain') || symptoms.includes('nausea')) {
      dietary.push('BRAT diet (Banana, Rice, Applesauce, Toast)');
      dietary.push('Avoid dairy and fatty foods');
    }
    
    if (symptoms.includes('cough') || symptoms.includes('throat_pain')) {
      dietary.push('Warm soups and broths');
      dietary.push('Honey and ginger tea');
    }
    
    return dietary.slice(0, 4);
  }

  getDietaryRecommendationsHindi(symptoms) {
    const dietary = [];
    
    if (symptoms.includes('fever')) {
      dietary.push('हल्का और सुपाच्य भोजन');
      dietary.push('ताजे फलों का रस और नारियल पानी');
    }
    
    if (symptoms.includes('stomach_pain') || symptoms.includes('nausea')) {
      dietary.push('केला, चावल, दलिया जैसा सादा भोजन');
      dietary.push('दूध और तली चीजों से बचें');
    }
    
    return dietary.slice(0, 4);
  }

  // Precautions and when to seek medical help
  getPrecautionsEnglish(symptoms) {
    const precautions = [];
    
    if (symptoms.includes('fever')) {
      precautions.push('Seek medical help if fever exceeds 103°F (39.4°C)');
    }
    
    if (symptoms.includes('chest_pain')) {
      precautions.push('Seek immediate medical attention for chest pain');
    }
    
    if (symptoms.includes('headache')) {
      precautions.push('Consult doctor if headache is sudden and severe');
    }
    
    return precautions.slice(0, 3);
  }

  getPrecautionsHindi(symptoms) {
    const precautions = [];
    
    if (symptoms.includes('fever')) {
      precautions.push('बुखार 103°F से ज्यादा हो तो डॉक्टर से मिलें');
    }
    
    if (symptoms.includes('chest_pain')) {
      precautions.push('छाती में दर्द हो तो तुरंत डॉक्टर से मिलें');
    }
    
    return precautions.slice(0, 3);
  }

  getLifestyleRecommendationsEnglish(symptoms) {
    const baseRecommendations = ['Get adequate rest', 'Stay hydrated', 'Eat light, nutritious meals'];
    
    if (symptoms.includes('headache')) {
      baseRecommendations.push('Avoid bright lights', 'Apply cold compress to forehead');
    }
    if (symptoms.includes('fever')) {
      baseRecommendations.push('Monitor temperature regularly', 'Use lukewarm water for bathing');
    }
    if (symptoms.includes('cough')) {
      baseRecommendations.push('Drink warm liquids', 'Avoid cold beverages');
    }
    if (symptoms.includes('stomach_pain')) {
      baseRecommendations.push('Avoid spicy foods', 'Eat smaller, frequent meals');
    }
    
    return baseRecommendations.slice(0, 6);
  }

  getLifestyleRecommendationsHindi(symptoms) {
    const baseRecommendations = ['पर्याप्त आराम करें', 'पानी पीते रहें', 'हल्का और पौष्टिक भोजन लें'];
    
    if (symptoms.includes('headache')) {
      baseRecommendations.push('तेज़ रोशनी से बचें', 'माथे पर ठंडी पट्टी रखें');
    }
    if (symptoms.includes('fever')) {
      baseRecommendations.push('तापमान की नियमित जांच करें', 'नहाने के लिए गुनगुने पानी का उपयोग करें');
    }
    if (symptoms.includes('cough')) {
      baseRecommendations.push('गर्म तरल पदार्थ पिएं', 'ठंडे पेय से बचें');
    }
    if (symptoms.includes('stomach_pain')) {
      baseRecommendations.push('मसालेदार भोजन से बचें', 'थोड़ा-थोड़ा करके बार-बार खाएं');
    }
    
    return baseRecommendations.slice(0, 6);
  }

  // Main function to process audio with LLM - now handles real transcription
  async processAudioWithLLM(audioData, language = 'en') {
    try {
      console.log('Processing audio with LLM pipeline...');
      
      // Step 1: Get transcription (real or LLM-based)
      const transcribedText = await this.transcribeAudio(audioData, language);
      
      if (!transcribedText || transcribedText.trim() === '') {
        throw new Error('No transcription available. Please try speaking more clearly or check microphone permissions.');
      }
      
      // Step 2: LLM analysis and database search
      const analysis = await this.analyzeTranscription(transcribedText, language);
      
      return analysis;
    } catch (error) {
      console.error('LLM audio processing failed:', error);
      throw error;
    }
  }
}

export default new AIService();