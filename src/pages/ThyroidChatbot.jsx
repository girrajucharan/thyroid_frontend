import React, { useState, useRef, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
  Chip,
  Card,
  CardContent,
  Grid,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import {
  sendChatMessage,
  analyzeThyroidFile
} from '../services/thyroidChatbotService';
import ThyroidChart from '../components/charts/ThyroidChart';

// Plain Text Content Formatter - Display clean text without markdown
const ContentFormatter = ({ content }) => {
  if (!content || typeof content !== 'string') {
    return <Typography color="error">Error: Invalid content</Typography>;
  }

  return (
    <Typography 
      component="div"
      sx={{ 
        whiteSpace: 'pre-wrap',
        lineHeight: 1.8,
        fontSize: '1rem',
        color: '#333',
        '& p': {
          marginBottom: '12px'
        }
      }}
    >
      {content}
    </Typography>
  );
};

function ThyroidChatbot() {
  const [activeTab, setActiveTab] = useState(0);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your thyroid health specialist. How can I help you today? You can ask me about TSH, T3, T4 levels, thyroid disorders, symptoms, or upload your lab results for analysis.'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [error, setError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage;
    setInputMessage('');
    setError('');

    // Add user message to chat
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await sendChatMessage(userMessage, sessionId);
      
      if (!response.isValidQuery) {
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: response.response, isWarning: true }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: response.response }
        ]);
      }
      
      if (response.sessionId) {
        setSessionId(response.sessionId);
      }
    } catch (err) {
      setError(err.message);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'I apologize, but I encountered an error. Please try again.',
          isError: true
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setError('Please upload a CSV file');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await analyzeThyroidFile(selectedFile);
      setAnalysisResult(result);
      setActiveTab(1); // Switch to Analysis tab
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getTrendIcon = (trendType) => {
    switch (trendType) {
      case 'DECREASING':
        return <TrendingDownIcon color="success" />;
      case 'INCREASING':
        return <TrendingUpIcon color="error" />;
      case 'FLAT':
        return <TrendingFlatIcon color="info" />;
      case 'REVERSING':
        return <TrendingUpIcon color="warning" sx={{ transform: 'rotate(90deg)' }} />;
      default:
        return null;
    }
  };

  const getTrendColor = (trendType) => {
    switch (trendType) {
      case 'DECREASING':
        return 'success';
      case 'INCREASING':
        return 'error';
      case 'FLAT':
        return 'info';
      case 'REVERSING':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <SmartToyIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
          <Typography variant="h4" component="h1">
            Thyroid Health Assistant
          </Typography>
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Professional thyroid care consultation and lab result analysis
        </Typography>

        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 2 }}>
          <Tab label="Chat Consultation" />
          <Tab label="Lab Analysis" />
        </Tabs>

        {/* Chat Tab */}
        {activeTab === 0 && (
          <Box>
            {/* Messages Container */}
            <Paper
              variant="outlined"
              sx={{
                height: 400,
                overflowY: 'auto',
                p: 2,
                mb: 2,
                bgcolor: 'grey.50'
              }}
            >
              {messages.map((message, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
                    mb: 2
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      maxWidth: '70%',
                      gap: 1
                    }}
                  >
                    {message.role === 'assistant' && (
                      <SmartToyIcon
                        sx={{
                          color: message.isWarning ? 'warning.main' : message.isError ? 'error.main' : 'primary.main',
                          mt: 0.5
                        }}
                      />
                    )}
                    <Paper
                      elevation={1}
                      sx={{
                        p: 2,
                        bgcolor: message.role === 'user' ? 'primary.main' : message.isWarning ? 'warning.light' : message.isError ? 'error.light' : 'white',
                        color: message.role === 'user' ? 'white' : 'text.primary'
                      }}
                    >
                      {message.role === 'assistant' ? (
                        <ContentFormatter content={message.content} />
                      ) : (
                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                          {message.content}
                        </Typography>
                      )}
                    </Paper>
                    {message.role === 'user' && (
                      <PersonIcon sx={{ color: 'primary.main', mt: 0.5 }} />
                    )}
                  </Box>
                </Box>
              ))}
              {isLoading && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SmartToyIcon sx={{ color: 'primary.main' }} />
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    Thinking...
                  </Typography>
                </Box>
              )}
              <div ref={messagesEndRef} />
            </Paper>

            {/* Input Area */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                multiline
                maxRows={4}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about thyroid health, symptoms, or lab results..."
                disabled={isLoading}
                variant="outlined"
              />
              <IconButton
                color="primary"
                onClick={handleSendMessage}
                disabled={isLoading || !inputMessage.trim()}
                sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } }}
              >
                <SendIcon />
              </IconButton>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError('')}>
                {error}
              </Alert>
            )}
          </Box>
        )}

        {/* Analysis Tab */}
        {activeTab === 1 && (
          <Box>
            {analysisResult ? (
              <Grid container spacing={3}>
                {/* TSH Trend */}
                {analysisResult.tshTrend && analysisResult.tshTrend.trendType !== 'INSUFFICIENT_DATA' && (
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Typography variant="h6" sx={{ flexGrow: 1 }}>
                            TSH Trend
                          </Typography>
                          {getTrendIcon(analysisResult.tshTrend.trendType)}
                        </Box>
                        <Chip
                          label={analysisResult.tshTrend.trendType}
                          color={getTrendColor(analysisResult.tshTrend.trendType)}
                          sx={{ mb: 2 }}
                        />
                        <List dense>
                          <ListItem>
                            <ListItemText
                              primary="Slope"
                              secondary={analysisResult.tshTrend.slope.toFixed(4)}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Change Rate"
                              secondary={`${analysisResult.tshTrend.changeRate.toFixed(2)}%`}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Interpretation"
                              secondary={analysisResult.tshTrend.interpretation}
                            />
                          </ListItem>
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {/* T3 Trend */}
                {analysisResult.t3Trend && analysisResult.t3Trend.trendType !== 'INSUFFICIENT_DATA' && (
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Typography variant="h6" sx={{ flexGrow: 1 }}>
                            T3 Trend
                          </Typography>
                          {getTrendIcon(analysisResult.t3Trend.trendType)}
                        </Box>
                        <Chip
                          label={analysisResult.t3Trend.trendType}
                          color={getTrendColor(analysisResult.t3Trend.trendType)}
                          sx={{ mb: 2 }}
                        />
                        <List dense>
                          <ListItem>
                            <ListItemText
                              primary="Slope"
                              secondary={analysisResult.t3Trend.slope.toFixed(4)}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Change Rate"
                              secondary={`${analysisResult.t3Trend.changeRate.toFixed(2)}%`}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Interpretation"
                              secondary={analysisResult.t3Trend.interpretation}
                            />
                          </ListItem>
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {/* T4 Trend */}
                {analysisResult.t4Trend && analysisResult.t4Trend.trendType !== 'INSUFFICIENT_DATA' && (
                  <Grid item xs={12} md={4}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Typography variant="h6" sx={{ flexGrow: 1 }}>
                            T4 Trend
                          </Typography>
                          {getTrendIcon(analysisResult.t4Trend.trendType)}
                        </Box>
                        <Chip
                          label={analysisResult.t4Trend.trendType}
                          color={getTrendColor(analysisResult.t4Trend.trendType)}
                          sx={{ mb: 2 }}
                        />
                        <List dense>
                          <ListItem>
                            <ListItemText
                              primary="Slope"
                              secondary={analysisResult.t4Trend.slope.toFixed(4)}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Change Rate"
                              secondary={`${analysisResult.t4Trend.changeRate.toFixed(2)}%`}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary="Interpretation"
                              secondary={analysisResult.t4Trend.interpretation}
                            />
                          </ListItem>
                        </List>
                      </CardContent>
                    </Card>
                  </Grid>
                )}

                {/* Overall Assessment */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Professional Assessment
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                        {analysisResult.overallAssessment}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Visual Charts */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="primary">
                        📊 Thyroid Levels Visualization
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      <ThyroidChart data={analysisResult.chartData} type="line" />
                    </CardContent>
                  </Card>
                </Grid>

                {/* Recommendations */}
                {analysisResult.recommendations && (
                  <Grid item xs={12}>
                    <Card sx={{ bgcolor: 'info.light' }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          Recommendations
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                          {analysisResult.recommendations}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </Grid>
            ) : (
              <Box>
                <Card sx={{ bgcolor: 'background.default', textAlign: 'center', py: 6 }}>
                  <CardContent>
                    <CloudUploadIcon sx={{ fontSize: 80, color: 'primary.main', mb: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Upload Lab Results
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Upload a CSV file with thyroid readings (Format: Date,TSH,T3,T4)
                    </Typography>
                    
                    <Box sx={{ mb: 2 }}>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                      />
                      <Button
                        variant="outlined"
                        startIcon={<AttachFileIcon />}
                        onClick={() => fileInputRef.current?.click()}
                        size="large"
                        sx={{ px: 4, py: 1.5 }}
                      >
                        SELECT FILE
                      </Button>
                    </Box>
                    
                    {selectedFile && (
                      <Box sx={{ mt: 3 }}>
                        <Chip 
                          label={selectedFile.name} 
                          onDelete={() => setSelectedFile(null)}
                          color="success"
                          icon={<AttachFileIcon />}
                          sx={{ mb: 2 }}
                        />
                        <br />
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<CloudUploadIcon />}
                          onClick={handleFileUpload}
                          disabled={isLoading}
                          size="large"
                          sx={{ px: 4, py: 1.5 }}
                        >
                          {isLoading ? 'Analyzing...' : 'Upload & Analyze'}
                        </Button>
                      </Box>
                    )}

                    <Box sx={{ mt: 4, textAlign: 'left', bgcolor: 'info.light', p: 2, borderRadius: 1 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        <strong>File Format Example:</strong>
                      </Typography>
                      <Typography variant="body2" component="pre" sx={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        Date,TSH,T3,T4{'\n'}
                        2024-01-01,4.5,120,8.5{'\n'}
                        2024-01-15,3.8,115,8.2{'\n'}
                        2024-02-01,3.2,125,8.8
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            )}
          </Box>
        )}
      </Paper>
    </Container>
  );
}

export default ThyroidChatbot;
