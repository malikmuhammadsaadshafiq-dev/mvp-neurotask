import { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  ScrollView, 
  ActivityIndicator,
  Animated,
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { Mic, Trash2, Check, Flame, AlertCircle } from 'lucide-react-native';

type Quadrant = 'do' | 'schedule' | 'delegate' | 'delete';

type Task = {
  id: string;
  title: string;
  quadrant: Quadrant;
  completed: boolean;
  chunks?: string[];
  createdAt: Date;
};

export default function NeuroTaskApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [streak, setStreak] = useState(7);
  const [selectedFilter, setSelectedFilter] = useState<'all' | Quadrant>('all');
  
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const completeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const demoTasks: Task[] = [
      {
        id: '1',
        title: 'Submit quarterly report ASAP deadline today',
        quadrant: 'do',
        completed: false,
        createdAt: new Date(),
      },
      {
        id: '2', 
        title: 'Schedule annual physical checkup',
        quadrant: 'schedule',
        completed: false,
        createdAt: new Date(),
      },
      {
        id: '3',
        title: 'Reply to urgent email from client about contract',
        quadrant: 'do',
        completed: true,
        createdAt: new Date(),
      },
      {
        id: '4',
        title: 'Research new noise-cancelling headphones',
        quadrant: 'delete',
        completed: false,
        createdAt: new Date(),
      },
      {
        id: '5',
        title: 'Book flight for conference next month',
        quadrant: 'schedule',
        completed: false,
        createdAt: new Date(),
      },
      {
        id: '6',
        title: 'Call mom birthday tomorrow urgent',
        quadrant: 'do',
        completed: false,
        chunks: ['Step 1: Buy card', 'Step 2: Call at 7pm'],
        createdAt: new Date(),
      }
    ];
    setTasks(demoTasks);
    
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isRecording]);

  const parseVoiceInput = (text: string): { cleanText: string; quadrant: Quadrant; chunks?: string[] } => {
    const fillerWords = /\b(um|uh|like|you know|so|basically|literally|actually|sort of|kind of|i mean)\b/gi;
    let cleanText = text.replace(fillerWords, '').replace(/\s+/g, ' ').trim();
    
    const lowerText = cleanText.toLowerCase();
    const hasUrgency = /\b(asap|urgent|today|now|emergency|deadline|immediately|tomorrow)\b/.test(lowerText);
    const hasImportance = /\b(important|crucial|critical|boss|client|meeting|project|deadline|mom|doctor)\b/.test(lowerText);
    
    let quadrant: Quadrant = 'delete';
    if (hasUrgency && hasImportance) quadrant = 'do';
    else if (!hasUrgency && hasImportance) quadrant = 'schedule';
    else if (hasUrgency && !hasImportance) quadrant = 'delegate';
    
    const needsChunking = cleanText.length > 45 || /\b(and then|also|plus|additionally)\b/.test(lowerText);
    let chunks: string[] | undefined;
    
    if (needsChunking) {
      if (cleanText.includes(' and ')) {
        chunks = cleanText.split(' and ').map(s => s.trim()).filter(s => s.length > 10);
      } else {
        chunks = [`Focus: ${cleanText.substring(0, 30)}...`, 'Review details', 'Execute'];
      }
    }
    
    return { cleanText, quadrant, chunks };
  };

  const processVoiceInput = async (text: string) => {
    if (!text.trim()) return;
    setIsProcessing(true);
    
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    const { cleanText, quadrant, chunks } = parseVoiceInput(text);
    
    const newTask: Task = {
      id: Date.now().toString(),
      title: cleanText,
      quadrant,
      completed: false,
      chunks,
      createdAt: new Date(),
    };
    
    setTasks(prev => [newTask, ...prev]);
    setInputText('');
    setIsProcessing(false);
    setIsRecording(false);
  };

  const simulateVoiceRecording = () => {
    setIsRecording(true);
    setTimeout(() => {
      const ramblings = [
        "Um, like, I need to call the dentist ASAP because my tooth hurts and it's important",
        "So basically I have to buy groceries and then cook dinner for tonight",
        "Uh, research project for work due tomorrow crucial"
      ];
      const random = ramblings[Math.floor(Math.random() * ramblings.length)];
      setInputText(random);
      setIsRecording(false);
      processVoiceInput(random);
    }, 2500);
  };

  const toggleComplete = (id: string) => {
    Animated.sequence([
      Animated.timing(completeAnim, {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(completeAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        if (!task.completed) {
          setStreak(s => s + 1);
        }
        return { ...task, completed: !task.completed };
      }
      return task;
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const filteredTasks = selectedFilter === 'all' 
    ? tasks 
    : tasks.filter(t => t.quadrant === selectedFilter);

  const getQuadrantColor = (q: Quadrant) => {
    switch(q) {
      case 'do': return '#ef4444';
      case 'schedule': return '#3b82f6';
      case 'delegate': return '#f59e0b';
      case 'delete': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getQuadrantLabel = (q: Quadrant) => {
    switch(q) {
      case 'do': return 'Do First';
      case 'schedule': return 'Schedule';
      case 'delegate': return 'Delegate';
      case 'delete': return 'Later';
    }
  };

  const getQuadrantIcon = (q: Quadrant) => {
    switch(q) {
      case 'do': return '🔥';
      case 'schedule': return '📅';
      case 'delegate': return '↗️';
      case 'delete': return '🗑️';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>NeuroTask</Text>
            <Text style={styles.subtitle}>Voice-first ADHD helper</Text>
          </View>
          <View style={styles.streakContainer}>
            <Flame color="#f59e0b" size={24} fill="#f59e0b" />
            <Text style={styles.streakText}>{streak}</Text>
          </View>
        </View>

        <View style={styles.matrixContainer}>
          {(['do', 'schedule', 'delegate', 'delete'] as Quadrant[]).map((q) => {
            const count = tasks.filter(t => t.quadrant === q && !t.completed).length;
            const isSelected = selectedFilter === q;
            return (
              <TouchableOpacity
                key={q}
                style={[
                  styles.quadrantCard,
                  { backgroundColor: getQuadrantColor(q) + (isSelected ? '40' : '15') },
                  isSelected && { borderWidth: 3, borderColor: getQuadrantColor(q) }
                ]}
                onPress={() => setSelectedFilter(selectedFilter === q ? 'all' : q)}
              >
                <Text style={styles.quadrantIcon}>{getQuadrantIcon(q)}</Text>
                <Text style={[styles.quadrantLabel, { color: getQuadrantColor(q) }]}>
                  {getQuadrantLabel(q)}
                </Text>
                <Text style={styles.quadrantCount}>{count}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.inputSection}>
          {isProcessing ? (
            <View style={styles.processingContainer}>
              <ActivityIndicator size="large" color="#3b82f6" />
              <Text style={styles.processingText}>Removing filler words...</Text>
              <Text style={styles.processingSubtext}>Detecting urgency & importance</Text>
            </View>
          ) : (
            <>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder="Ramble here or tap mic..."
                  placeholderTextColor="#9ca3af"
                  multiline
                  maxLength={200}
                />
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <TouchableOpacity
                    style={[styles.micButton, isRecording && styles.micButtonRecording]}
                    onPress={simulateVoiceRecording}
                    disabled={isRecording}
                  >
                    <Mic color="#fff" size={24} />
                  </TouchableOpacity>
                </Animated.View>
              </View>
              
              {inputText.length > 0 && (
                <TouchableOpacity 
                  style={styles.addButton}
                  onPress={() => processVoiceInput(inputText)}
                >
                  <Text style={styles.addButtonText}>AI Parse & Add</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false}>
          {filteredTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No tasks in this quadrant</Text>
              <Text style={styles.emptySubtext}>Tap the mic and ramble freely!</Text>
            </View>
          ) : (
            filteredTasks.map((task, index) => (
              <Animated.View 
                key={task.id}
                style={[
                  styles.taskCard,
                  { borderLeftColor: getQuadrantColor(task.quadrant) },
                  task.completed && styles.completedCard
                ]}
              >
                <TouchableOpacity 
                  style={styles.taskContent}
                  onPress={() => toggleComplete(task.id)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.checkbox,
                    task.completed && { backgroundColor: '#10b981', borderColor: '#10b981' }
                  ]}>
                    {task.completed && <Check color="#fff" size={16} strokeWidth={3} />}
                  </View>
                  
                  <View style={styles.taskTextContainer}>
                    <Text style={[
                      styles.taskTitle,
                      task.completed && styles.completedTask
                    ]}>
                      {task.title}
                    </Text>
                    
                    <View style={styles.taskMeta}>
                      <View style={[
                        styles.tag,
                        { backgroundColor: getQuadrantColor(task.quadrant) + '20' }
                      ]}>
                        <Text style={[
                          styles.tagText, 
                          { color: getQuadrantColor(task.quadrant) }
                        ]}>
                          {getQuadrantLabel(task.quadrant)}
                        </Text>
                      </View>
                      
                      {task.chunks && !task.completed && (
                        <View style={styles.chipTag}>
                          <AlertCircle size={12} color="#8b5cf6" />
                          <Text style={styles.chipText}>Chunked</Text>
                        </View>
                      )}
                    </View>

                    {task.chunks && !task.completed && (
                      <View style={styles.chunksBox}>
                        {task.chunks.map((chunk, idx) => (
                          <View key={idx} style={styles.chunkRow}>
                            <View style={styles.chunkDot} />
                            <Text style={styles.chunkText}>{chunk}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => deleteTask(task.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Trash2 color="#ef4444" size={20} />
                </TouchableOpacity>
              </Animated.View>
            ))
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  streakText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f59e0b',
    marginLeft: 6,
  },
  matrixContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  quadrantCard: {
    flex: 1,
    minWidth: '23%',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quadrantIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  quadrantLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quadrantCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 2,
  },
  inputSection: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
    lineHeight: 22,
    maxHeight: 100,
    paddingTop: 4,
  },
  micButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  micButtonRecording: {
    backgroundColor: '#ef4444',
    shadowColor: '#ef4444',
  },
  processingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  processingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  processingSubtext: {
    marginTop: 4,
    fontSize: 14,
    color: '#6b7280',
  },
  addButton: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  taskList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    opacity: 0.6,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  taskCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  completedCard: {
    opacity: 0.7,
    backgroundColor: '#f9fafb',
  },
  taskContent: {
    flex: 1,
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: '#d1d5db',
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskTextContainer: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    color: '#1f2937',
    lineHeight: 22,
    fontWeight: '500',
  },
  completedTask: {
    textDecorationLine: 'line-through',
    color: '#9ca3af',
  },
  taskMeta: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  chipTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ede9fe',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  chipText: {
    fontSize: 11,
    color: '#8b5cf6',
    fontWeight: '600',
  },
  chunksBox: {
    marginTop: 10,
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    gap: 8,
  },
  chunkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chunkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8b5cf6',
  },
  chunkText: {
    fontSize: 13,
    color: '#4b5563',
    flex: 1,
  },
  deleteButton: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
