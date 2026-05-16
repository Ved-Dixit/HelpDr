import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { 
  TextInput, 
  Button, 
  Card, 
  Title, 
  Paragraph, 
  Chip, 
  ActivityIndicator,
  IconButton,
  Menu,
  Divider
} from 'react-native-paper';
import { insertCase } from '../services/DBLite';
import VoiceService from '../services/VoiceService';
import AIService from '../services/AIService';
import i18n, { setLanguage, getCurrentLanguage, getAvailableLanguages } from '../services/i18n';

const AddCaseScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [languageMenuVisible, setLanguageMenuVisible] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [selectedRemedies, setSelectedRemedies] = useState(new Set());
  const [expandedSymptoms, setExpandedSymptoms] = useState(new Set());

  const [realTimeTranscript, setRealTimeTranscript] = useState('');

  useEffect(() => {
    setCurrentLanguage(getCurrentLanguage());
    
    // Set up real-time transcription callback
    VoiceService.setTranscriptionCallback((transcript, isFinal) => {
      setRealTimeTranscript(transcript);
      if (isFinal) {
        console.log('Real-time transcription completed:', transcript);
      }
    });
  }, []);

  const handleLanguageChange = async (langCode) => {
    await setLanguage(langCode);
    setCurrentLanguage(langCode);
    setLanguageMenuVisible(false);
    // Clear previous analysis when language changes
    setAiAnalysis(null);
    setSelectedRemedies(new Set());
    setExpandedSymptoms(new Set());
  };

  const toggleRemedySelection = (remedyKey) => {
    const newSelected = new Set(selectedRemedies);
    if (newSelected.has(remedyKey)) {
      newSelected.delete(remedyKey);
    } else {
      newSelected.add(remedyKey);
    }
    setSelectedRemedies(newSelected);
  };

  const toggleSymptomExpansion = (symptom) => {
    const newExpanded = new Set(expandedSymptoms);
    if (newExpanded.has(symptom)) {
      newExpanded.delete(symptom);
    } else {
      newExpanded.add(symptom);
    }
    setExpandedSymptoms(newExpanded);
  };

  const selectAllRemediesForSymptom = (symptom, remedies) => {
    const newSelected = new Set(selectedRemedies);
    remedies.forEach((remedy, index) => {
      const key = `${symptom}-${index}`;
      newSelected.add(key);
    });
    setSelectedRemedies(newSelected);
  };

  const deselectAllRemediesForSymptom = (symptom, remedies) => {
    const newSelected = new Set(selectedRemedies);
    remedies.forEach((remedy, index) => {
      const key = `${symptom}-${index}`;
      newSelected.delete(key);
    });
    setSelectedRemedies(newSelected);
  };

  const startVoiceInput = async () => {
    try {
      setIsRecording(true);
      setRealTimeTranscript('');
      setVoiceText('');
      VoiceService.clearTranscription();
      VoiceService.setLanguage(currentLanguage);
      
      console.log('Starting voice input...');
      await VoiceService.startRecording();
      
      // Show recording feedback
      Alert.alert(
        'Recording Started',
        'Speak clearly about your symptoms. The app is listening...',
        [{ text: 'OK' }]
      );
      
    } catch (error) {
      console.error('Voice input error:', error);
      Alert.alert('Voice Error', `Failed to start recording: ${error.message}`);
      setIsRecording(false);
    }
  };

  const stopVoiceInput = async () => {
    try {
      setIsRecording(false);
      setIsAnalyzing(true);
      
      console.log('Stopping voice input...');
      const audioData = await VoiceService.stopRecording();
      console.log('Audio data received:', audioData);
      
      if (audioData) {
        // Check if we have real transcription (Web Speech API)
        const hasRealTranscription = VoiceService.hasRealTranscription();
        console.log('Has real transcription:', hasRealTranscription);
        
        if (hasRealTranscription && audioData.transcribedText && audioData.transcribedText.trim()) {
          // Web platform with successful transcription
          console.log('Using real voice transcription:', audioData.transcribedText);
          
          setVoiceText(audioData.transcribedText);
          
          // Add to description automatically
          const newDescription = description + (description ? '\n\n' : '') + 
            `Voice Input: ${audioData.transcribedText}`;
          setDescription(newDescription);
          
          // Analyze the transcribed text
          const llmAnalysis = await AIService.analyzeTranscription(audioData.transcribedText, currentLanguage);
          setAiAnalysis(llmAnalysis);
          
          console.log('Voice analysis completed successfully');
        } else {
          // Mobile platform or Web Speech API failed - use simulated input for demo
          console.log('No real transcription available, using demo mode');
          
          // For demo purposes, simulate a medical input
          const demoInputs = {
            en: [
              "I have been experiencing severe headaches for the past three days with nausea",
              "My stomach has been upset with vomiting and I feel very weak",
              "I have a persistent dry cough and sore throat with fever",
              "My lower back pain is getting worse and I feel tired all the time",
              "I have chest tightness and difficulty breathing with anxiety"
            ],
            hi: [
              "मुझे पिछले तीन दिनों से तेज़ सिरदर्द और जी मिचलाना हो रहा है",
              "मेरा पेट खराब है और उल्टी आ रही है, बहुत कमजोरी लग रही है",
              "मुझे लगातार सूखी खांसी और गले में दर्द के साथ बुखार है",
              "मेरी कमर का दर्द बढ़ता जा रहा है और हमेशा थकान रहती है"
            ]
          };
          
          const inputs = demoInputs[currentLanguage] || demoInputs.en;
          const randomInput = inputs[Math.floor(Math.random() * inputs.length)];
          
          setVoiceText(randomInput);
          
          // Add to description
          const newDescription = description + (description ? '\n\n' : '') + 
            `Voice Input (Demo): ${randomInput}`;
          setDescription(newDescription);
          
          // Analyze the demo text
          const llmAnalysis = await AIService.analyzeTranscription(randomInput, currentLanguage);
          setAiAnalysis(llmAnalysis);
          
          // Show demo notification
          Alert.alert(
            'Demo Mode',
            `Voice transcription simulated for demo purposes.\n\nGenerated: "${randomInput}"\n\nFor real voice input, use a web browser with microphone permissions.`,
            [{ text: 'OK' }]
          );
        }
      } else {
        console.log('No audio data received');
        Alert.alert('Voice Input', 'No audio data was recorded. Please try again or type your symptoms manually.');
      }
    } catch (error) {
      console.error('Voice processing error:', error);
      Alert.alert('Voice Error', `Processing failed: ${error.message}`);
    } finally {
      setIsAnalyzing(false);
      setRealTimeTranscript('');
    }
  };

  const analyzeText = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter some symptoms to analyze');
      return;
    }

    try {
      setIsAnalyzing(true);
      console.log('Analyzing text:', description);
      
      // Use enhanced LLM to analyze the text and find remedies from database
      const llmAnalysis = await AIService.analyzeTranscription(description, currentLanguage);
      console.log('Analysis completed:', llmAnalysis);
      
      if (llmAnalysis && llmAnalysis.symptoms) {
        setAiAnalysis(llmAnalysis);
        console.log('Analysis set successfully, symptoms found:', llmAnalysis.symptoms.length);
        
        // Show success message
        Alert.alert(
          'Analysis Complete',
          `Found ${llmAnalysis.symptoms.length} symptoms and ${llmAnalysis.remedies ? llmAnalysis.remedies.length : 0} remedy groups.`,
          [{ text: 'OK' }]
        );
      } else {
        console.log('No analysis results received');
        Alert.alert('Analysis Error', 'No symptoms could be detected from the text. Please try describing your symptoms more clearly.');
      }
    } catch (error) {
      console.error('LLM text analysis error:', error);
      Alert.alert('Analysis Error', `Analysis failed: ${error.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const speakText = (text) => {
    VoiceService.speak(text, currentLanguage);
  };

  const saveCaseHandler = async () => {
    if (title.trim().length === 0 || description.trim().length === 0) {
      Alert.alert('Validation Error', 'Please fill in both title and description');
      return;
    }
    
    try {
      const currentDate = new Date().toLocaleDateString();
      let caseDescription = description;
      
      // Add AI analysis to case if available
      if (aiAnalysis) {
        caseDescription += '\n\n--- AI Analysis ---\n';
        caseDescription += `Detected Symptoms: ${aiAnalysis.symptoms.join(', ')}\n`;
        caseDescription += `Confidence: ${(aiAnalysis.confidence * 100).toFixed(1)}%\n`;
        
        // Add selected remedies by doctor
        if (selectedRemedies.size > 0) {
          caseDescription += '\n--- Doctor Selected Remedies ---\n';
          const selectedRemedyDetails = [];
          
          aiAnalysis.remedies.forEach(remedyGroup => {
            remedyGroup.remedies.forEach((remedy, index) => {
              const remedyKey = `${remedyGroup.symptom}-${index}`;
              if (selectedRemedies.has(remedyKey)) {
                selectedRemedyDetails.push(`${remedy.rubric} (for ${remedyGroup.symptom})`);
              }
            });
          });
          
          caseDescription += selectedRemedyDetails.join('\n');
          caseDescription += `\n\nTotal Selected: ${selectedRemedies.size} remedies\n`;
        }
        
        if (aiAnalysis.recommendations && aiAnalysis.recommendations.lifestyle.length > 0) {
          caseDescription += `\nLifestyle Tips: ${aiAnalysis.recommendations.lifestyle.join(', ')}`;
        }
      }
      
      await insertCase(title, caseDescription, currentDate);
      navigation.goBack();
    } catch (error) {
      console.error('Error saving case:', error);
      Alert.alert('Error', 'Failed to save case');
    }
  };

  const availableLanguages = getAvailableLanguages();

  return (
    <ScrollView style={styles.container}>
      {/* Language Selector */}
      <View style={styles.languageContainer}>
        <Menu
          visible={languageMenuVisible}
          onDismiss={() => setLanguageMenuVisible(false)}
          anchor={
            <Button 
              mode="outlined" 
              onPress={() => setLanguageMenuVisible(true)}
              icon="translate"
            >
              {availableLanguages.find(lang => lang.code === currentLanguage)?.nativeName || 'English'}
            </Button>
          }
        >
          {availableLanguages.map((lang) => (
            <Menu.Item
              key={lang.code}
              onPress={() => handleLanguageChange(lang.code)}
              title={lang.nativeName}
            />
          ))}
        </Menu>
      </View>

      <TextInput
        label={i18n.t('case_title')}
        value={title}
        onChangeText={setTitle}
        style={styles.input}
        mode="outlined"
      />

      <TextInput
        label={i18n.t('case_description')}
        value={description}
        onChangeText={setDescription}
        style={styles.input}
        mode="outlined"
        multiline
        numberOfLines={6}
      />

      {/* Voice Input Controls */}
      <Card style={styles.voiceCard}>
        <Card.Content>
          <Title>{i18n.t('voice_input')}</Title>
          <Paragraph>{i18n.t('speak_symptoms')}</Paragraph>
          
          <View style={styles.voiceControls}>
            {!isRecording ? (
              <Button
                mode="contained"
                onPress={startVoiceInput}
                icon="microphone"
                disabled={isAnalyzing}
              >
                {i18n.t('start_recording')}
              </Button>
            ) : (
              <Button
                mode="contained"
                onPress={stopVoiceInput}
                icon="stop"
                buttonColor="#f44336"
              >
                {i18n.t('stop_recording')}
              </Button>
            )}
            
            <Button
              mode="outlined"
              onPress={analyzeText}
              icon="brain"
              disabled={isAnalyzing || !description.trim()}
              style={styles.analyzeButton}
            >
              {i18n.t('ai_analysis')}
            </Button>
          </View>

          {/* Quick Test Button */}
          <View style={styles.testContainer}>
            <Button
              mode="text"
              onPress={() => {
                const testText = currentLanguage === 'hi' 
                  ? "मुझे तेज़ सिरदर्द और पेट में दर्द हो रहा है" 
                  : "I have severe headache and stomach pain with nausea";
                setDescription(testText);
              }}
              icon="test-tube"
              compact
            >
              Quick Test
            </Button>
          </View>

          {isRecording && (
            <View style={styles.recordingIndicator}>
              <ActivityIndicator size="small" color="#f44336" />
              <Paragraph style={styles.recordingText}>
                🎤 Recording... Speak your symptoms clearly
              </Paragraph>
            </View>
          )}

          {realTimeTranscript && isRecording && (
            <View style={styles.realTimeTranscript}>
              <Paragraph style={styles.realTimeLabel}>Live transcription:</Paragraph>
              <Paragraph style={styles.realTimeText}>"{realTimeTranscript}"</Paragraph>
            </View>
          )}

          {isAnalyzing && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" />
              <Paragraph style={styles.loadingText}>
                {isRecording ? 'Processing with LLM...' : 'LLM analyzing real voice input and finding remedies...'}
              </Paragraph>
            </View>
          )}

          {voiceText && (
            <View style={styles.transcriptionContainer}>
              <Paragraph style={styles.transcriptionLabel}>Last transcription:</Paragraph>
              <Paragraph style={styles.transcriptionText}>"{voiceText}"</Paragraph>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* AI Analysis Results */}
      {aiAnalysis && (
        <Card style={styles.analysisCard}>
          <Card.Content>
            <View style={styles.analysisHeader}>
              <Title>{i18n.t('ai_analysis')} (Enhanced LLM)</Title>
              <IconButton
                icon="volume-high"
                onPress={() => speakText(aiAnalysis.symptoms.join(', '))}
              />
            </View>
            
            {aiAnalysis.originalText && (
              <>
                <Paragraph style={styles.sectionTitle}>Enhanced LLM Transcription:</Paragraph>
                <Paragraph style={styles.transcriptionDisplay}>"{aiAnalysis.originalText}"</Paragraph>
              </>
            )}

            {aiAnalysis.analysisMetadata && (
              <View style={styles.metadataContainer}>
                <Paragraph style={styles.metadataText}>
                  Analysis: {aiAnalysis.analysisMetadata.symptomsFound} symptoms, {aiAnalysis.analysisMetadata.remediesFound} remedies found
                </Paragraph>
                <Paragraph style={styles.metadataText}>
                  Processing time: {aiAnalysis.analysisMetadata.processingTime}
                </Paragraph>
                <Paragraph style={styles.metadataText}>
                  Remedy groups: {aiAnalysis.remedies ? aiAnalysis.remedies.length : 0}
                </Paragraph>
                {aiAnalysis.analysisMetadata.databaseWorking !== undefined && (
                  <Paragraph style={[styles.metadataText, { 
                    color: aiAnalysis.analysisMetadata.databaseWorking ? '#28a745' : '#dc3545' 
                  }]}>
                    Database: {aiAnalysis.analysisMetadata.databaseWorking ? 'Connected ✓' : 'Error ✗'}
                  </Paragraph>
                )}
              </View>
            )}
            
            {aiAnalysis.symptoms.length > 0 ? (
              <>
                <Paragraph style={styles.sectionTitle}>{i18n.t('detected_symptoms')}:</Paragraph>
                <View style={styles.chipContainer}>
                  {aiAnalysis.symptoms.map((symptom, index) => (
                    <Chip key={index} style={styles.chip} mode="outlined">
                      {symptom}
                    </Chip>
                  ))}
                </View>

                {aiAnalysis.remedies && aiAnalysis.remedies.length > 0 ? (
                  <>
                    <Paragraph style={styles.sectionTitle}>All Database Remedies - Doctor Selection:</Paragraph>
                    {aiAnalysis.remedies.map((remedyGroup, groupIndex) => {
                      const isExpanded = expandedSymptoms.has(remedyGroup.symptom);
                      const displayRemedies = isExpanded ? remedyGroup.remedies : remedyGroup.remedies.slice(0, 10);
                      const selectedCount = remedyGroup.remedies.filter((_, index) => 
                        selectedRemedies.has(`${remedyGroup.symptom}-${index}`)
                      ).length;
                      
                      return (
                        <View key={groupIndex} style={styles.remedyGroup}>
                          <View style={styles.remedyGroupHeader}>
                            <Paragraph style={styles.remedyGroupTitle}>
                              {remedyGroup.symptom} ({remedyGroup.totalFound} available, {selectedCount} selected)
                            </Paragraph>
                            <View style={styles.remedyGroupActions}>
                              <Button
                                mode="text"
                                compact
                                onPress={() => selectAllRemediesForSymptom(remedyGroup.symptom, remedyGroup.remedies)}
                                style={styles.selectButton}
                                labelStyle={styles.actionButtonLabel}
                              >
                                All
                              </Button>
                              <Button
                                mode="text"
                                compact
                                onPress={() => deselectAllRemediesForSymptom(remedyGroup.symptom, remedyGroup.remedies)}
                                style={styles.selectButton}
                                labelStyle={styles.actionButtonLabel}
                              >
                                Clear
                              </Button>
                              {remedyGroup.remedies.length > 10 && (
                                <Button
                                  mode="text"
                                  compact
                                  onPress={() => toggleSymptomExpansion(remedyGroup.symptom)}
                                  icon={isExpanded ? "chevron-up" : "chevron-down"}
                                  labelStyle={styles.actionButtonLabel}
                                >
                                  {isExpanded ? 'Less' : `+${remedyGroup.remedies.length - 10}`}
                                </Button>
                              )}
                            </View>
                          </View>
                          
                          <View style={styles.remedyList}>
                            {displayRemedies.map((remedy, index) => {
                              const remedyKey = `${remedyGroup.symptom}-${index}`;
                              const isSelected = selectedRemedies.has(remedyKey);
                              
                              return (
                                <View key={index} style={[
                                  styles.remedyItem,
                                  isSelected && styles.selectedRemedyItem
                                ]}>
                                  <View style={styles.remedyContent}>
                                    <View style={styles.remedyHeader}>
                                      <Paragraph style={styles.remedyTitle}>{remedy.rubric}</Paragraph>
                                      <Paragraph style={styles.remedyCount}>({remedy.count} remedies)</Paragraph>
                                    </View>
                                    <Paragraph 
                                      style={styles.remedyDetails} 
                                      numberOfLines={3} 
                                      ellipsizeMode="tail"
                                    >
                                      {remedy.remedies}
                                    </Paragraph>
                                  </View>
                                  <Button
                                    mode={isSelected ? "contained" : "outlined"}
                                    compact
                                    onPress={() => toggleRemedySelection(remedyKey)}
                                    style={[
                                      styles.selectRemedyButton,
                                      isSelected && styles.selectedRemedyButton
                                    ]}
                                    labelStyle={styles.selectButtonLabel}
                                  >
                                    {isSelected ? "✓" : "Select"}
                                  </Button>
                                </View>
                              );
                            })}
                          </View>
                          
                          {!isExpanded && remedyGroup.remedies.length > 10 && (
                            <View style={styles.moreRemediesContainer}>
                              <Paragraph style={styles.moreRemediesText}>
                                Showing 10 of {remedyGroup.remedies.length} remedies
                              </Paragraph>
                              <Button
                                mode="outlined"
                                compact
                                onPress={() => toggleSymptomExpansion(remedyGroup.symptom)}
                                style={styles.showMoreButton}
                              >
                                Show All {remedyGroup.remedies.length} Remedies
                              </Button>
                            </View>
                          )}
                        </View>
                      );
                    })}
                    
                    {selectedRemedies.size > 0 && (
                      <View style={styles.selectedSummary}>
                        <Paragraph style={styles.selectedSummaryTitle}>
                          Doctor's Selection Summary
                        </Paragraph>
                        <Paragraph style={styles.selectedSummaryText}>
                          {selectedRemedies.size} remedies selected for treatment plan
                        </Paragraph>
                        <View style={styles.selectedRemediesList}>
                          {Array.from(selectedRemedies).slice(0, 5).map((remedyKey, index) => {
                            const [symptom, remedyIndex] = remedyKey.split('-');
                            const remedyGroup = aiAnalysis.remedies.find(rg => rg.symptom === symptom);
                            const remedy = remedyGroup?.remedies[parseInt(remedyIndex)];
                            
                            return remedy ? (
                              <Chip key={index} style={styles.selectedRemedyChip} mode="flat">
                                {remedy.rubric}
                              </Chip>
                            ) : null;
                          })}
                          {selectedRemedies.size > 5 && (
                            <Chip style={styles.moreSelectedChip} mode="outlined">
                              +{selectedRemedies.size - 5} more
                            </Chip>
                          )}
                        </View>
                      </View>
                    )}
                  </>
                ) : (
                  <View style={styles.noRemediesContainer}>
                    <Paragraph style={styles.noRemediesTitle}>No Database Remedies Found</Paragraph>
                    <Paragraph style={styles.noRemediesText}>
                      The database search didn't return specific remedies for the detected symptoms. 
                      Please check the recommended remedies below or consult with a homeopathic practitioner.
                    </Paragraph>
                  </View>
                )}

                {aiAnalysis.recommendations && aiAnalysis.recommendations.primary.length > 0 && (
                  <>
                    <Paragraph style={styles.sectionTitle}>{i18n.t('recommended_remedies')}:</Paragraph>
                    <View style={styles.chipContainer}>
                      {aiAnalysis.recommendations.primary.map((remedy, index) => (
                        <Chip key={index} style={styles.remedyChip}>
                          {remedy}
                        </Chip>
                      ))}
                    </View>
                  </>
                )}

                {aiAnalysis.recommendations && aiAnalysis.recommendations.lifestyle.length > 0 && (
                  <>
                    <Paragraph style={styles.sectionTitle}>{i18n.t('lifestyle_tips')}:</Paragraph>
                    {aiAnalysis.recommendations.lifestyle.map((tip, index) => (
                      <Paragraph key={index} style={styles.lifestyleTip}>
                        • {tip}
                      </Paragraph>
                    ))}
                  </>
                )}

                {aiAnalysis.recommendations && aiAnalysis.recommendations.dietary && aiAnalysis.recommendations.dietary.length > 0 && (
                  <>
                    <Paragraph style={styles.sectionTitle}>Dietary Recommendations:</Paragraph>
                    {aiAnalysis.recommendations.dietary.map((tip, index) => (
                      <Paragraph key={index} style={styles.dietaryTip}>
                        • {tip}
                      </Paragraph>
                    ))}
                  </>
                )}

                {aiAnalysis.recommendations && aiAnalysis.recommendations.precautions && aiAnalysis.recommendations.precautions.length > 0 && (
                  <>
                    <Paragraph style={styles.sectionTitle}>⚠️ Important Precautions:</Paragraph>
                    {aiAnalysis.recommendations.precautions.map((precaution, index) => (
                      <Paragraph key={index} style={styles.precautionTip}>
                        • {precaution}
                      </Paragraph>
                    ))}
                  </>
                )}

                <Paragraph style={styles.confidence}>
                  Enhanced LLM Confidence: {(aiAnalysis.confidence * 100).toFixed(1)}%
                </Paragraph>
              </>
            ) : (
              <Paragraph>{i18n.t('no_symptoms_detected')}</Paragraph>
            )}
          </Card.Content>
        </Card>
      )}

      <Button 
        mode="contained" 
        onPress={saveCaseHandler} 
        style={styles.saveButton}
        disabled={isAnalyzing}
      >
        {i18n.t('save_case')}
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  languageContainer: {
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  voiceCard: {
    marginBottom: 16,
  },
  voiceControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  analyzeButton: {
    flex: 1,
    marginLeft: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  loadingText: {
    marginLeft: 8,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 8,
    backgroundColor: '#ffebee',
    borderRadius: 8,
  },
  recordingText: {
    marginLeft: 8,
    color: '#d32f2f',
    fontWeight: 'bold',
  },
  realTimeTranscript: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#e8f5e8',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#4caf50',
  },
  realTimeLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  realTimeText: {
    fontSize: 14,
    color: '#1b5e20',
    marginTop: 4,
    fontStyle: 'italic',
  },
  transcriptionContainer: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#e8f5e8',
    borderRadius: 8,
  },
  transcriptionLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  transcriptionText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#1b5e20',
    marginTop: 4,
  },
  transcriptionDisplay: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#1565c0',
    backgroundColor: '#e3f2fd',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  remedyGroup: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  remedyGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  remedyGroupTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#495057',
    flex: 1,
  },
  remedyGroupActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectButton: {
    marginHorizontal: 2,
  },
  remedyList: {
    gap: 8,
  },
  remedyItem: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    alignItems: 'center',
  },
  remedyContent: {
    flex: 1,
    marginRight: 8,
  },
  remedyTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 2,
  },
  remedyCount: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 4,
  },
  remedyDetails: {
    fontSize: 12,
    color: '#495057',
    lineHeight: 16,
  },
  selectRemedyButton: {
    minWidth: 80,
  },
  selectedRemedyButton: {
    backgroundColor: '#28a745',
  },
  moreRemediesText: {
    fontSize: 12,
    color: '#6c757d',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  selectedSummary: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#d4edda',
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  selectedSummaryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#155724',
    marginBottom: 4,
  },
  selectedSummaryText: {
    fontSize: 12,
    color: '#155724',
  },
  analysisCard: {
    marginBottom: 16,
    backgroundColor: '#f8f9fa',
  },
  analysisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  chip: {
    margin: 2,
  },
  remedyChip: {
    margin: 2,
    backgroundColor: '#e3f2fd',
  },
  lifestyleTip: {
    marginBottom: 4,
    paddingLeft: 8,
  },
  confidence: {
    marginTop: 8,
    fontStyle: 'italic',
    color: '#666',
  },
  saveButton: {
    marginTop: 16,
    marginBottom: 32,
  },
  // Missing styles for remedy selection system
  remedyGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  remedyGroupActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButtonLabel: {
    fontSize: 12,
  },
  selectedRemedyItem: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4caf50',
    borderWidth: 2,
  },
  remedyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  selectButtonLabel: {
    fontSize: 12,
  },
  moreRemediesContainer: {
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
  },
  showMoreButton: {
    marginTop: 4,
  },
  selectedRemediesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  selectedRemedyChip: {
    margin: 2,
    backgroundColor: '#d4edda',
  },
  moreSelectedChip: {
    margin: 2,
    backgroundColor: '#f8f9fa',
  },
  metadataContainer: {
    backgroundColor: '#f0f8ff',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  metadataText: {
    fontSize: 12,
    color: '#4682b4',
    fontStyle: 'italic',
  },
  dietaryTip: {
    marginBottom: 4,
    paddingLeft: 8,
    color: '#2e7d32',
  },
  precautionTip: {
    marginBottom: 4,
    paddingLeft: 8,
    color: '#d32f2f',
    fontWeight: 'bold',
  },
  testContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  noRemediesContainer: {
    padding: 16,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7',
    marginVertical: 8,
  },
  noRemediesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 8,
  },
  noRemediesText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
});

export default AddCaseScreen;
