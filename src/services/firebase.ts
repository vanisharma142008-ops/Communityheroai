import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  addDoc, 
  updateDoc,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  updateProfile,
  signOut
} from 'firebase/auth';
import { CivicIssue, ActivityLog, CivicUser, Comment, Notification } from '../types';

const firebaseConfig = {
  projectId: "dappled-wall-3dpgw",
  appId: "1:1028136104296:web:bb251883697b6ab88ca6dd",
  apiKey: "AIzaSyDmEEEM9GXrB8106bpi11b3-Nko7XkuGcU",
  authDomain: "dappled-wall-3dpgw.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-370371a0-27fb-4e24-9834-6a9ec1055a55",
  storageBucket: "dappled-wall-3dpgw.firebasestorage.app",
  messagingSenderId: "1028136104296"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);

// Default mock location for San Francisco
export const SF_CENTER = { lat: 37.7749, lng: -122.4194 };

// Helper to check if database is empty and seed
export async function seedDemoDataIfEmpty() {
  try {
    const issuesSnap = await getDocs(query(collection(db, 'civic_issues'), limit(1)));
    if (!issuesSnap.empty) {
      console.log('Database already has data. Skipping seed.');
      return;
    }

    console.log('Seeding demo data into Firestore...');
    const batch = writeBatch(db);

    // Seed Demo Users
    const demoUsers: CivicUser[] = [
      {
        uid: 'user_alex',
        displayName: 'Alex Rivers',
        email: 'alex.rivers@civichero.org',
        xp: 1450,
        level: 4,
        rankName: 'Community Hero',
        badges: ['First Report', 'Verified Reporter', 'Top Contributor', 'Community Helper'],
        joinedAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
        reportsCount: 14,
        verificationsCount: 38,
        resolvedCount: 9,
      },
      {
        uid: 'user_sarah',
        displayName: 'Sarah Jenkins',
        email: 'sarah.j@civichero.org',
        xp: 850,
        level: 2,
        rankName: 'Contributor',
        badges: ['First Report', 'Verified Reporter'],
        joinedAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
        reportsCount: 6,
        verificationsCount: 12,
        resolvedCount: 3,
      },
      {
        uid: 'user_marcus',
        displayName: 'Marcus Vance',
        email: 'marcus.v@civichero.org',
        xp: 2200,
        level: 5,
        rankName: 'Guardian',
        badges: ['First Report', 'Verified Reporter', 'Top Contributor', 'Community Helper', 'Problem Solver', '100 Votes'],
        joinedAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
        reportsCount: 22,
        verificationsCount: 84,
        resolvedCount: 16,
      }
    ];

    for (const u of demoUsers) {
      batch.set(doc(db, 'users', u.uid), u);
    }

    // Seed Demo Civic Issues
    const now = Date.now();
    const mockIssues: CivicIssue[] = [
      {
        id: 'issue_01',
        title: 'Deep Water Line Rupture with Severe Road Flooding',
        description: 'Large water main break at the intersection of Valencia and 18th St. Water is bubbling out forcefully, flooding the crosswalk and creating a major hazard for cyclists and pedestrians. Stream is eroding the roadbed.',
        category: 'Water leakage',
        severity: 'Critical',
        priority: 'Critical',
        priorityScore: 92,
        status: 'In Progress',
        imageUrl: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&q=80&w=600',
        location: { lat: 37.7615, lng: -122.4214 },
        address: 'Valencia St & 18th St, San Francisco, CA 94110',
        reporterId: 'user_alex',
        reporterName: 'Alex Rivers',
        department: 'Water Department',
        createdAt: new Date(now - 4 * 3600 * 1000).toISOString(), // 4 hrs ago
        updatedAt: new Date(now - 2 * 3600 * 1000).toISOString(),
        votesCount: 18,
        upvotes: ['user_sarah', 'user_marcus', 'temp_01', 'temp_02', 'temp_03'],
        downvotes: [],
        commentsCount: 3,
        confidence: 96,
        timeline: [
          {
            id: 't1',
            status: 'Reported',
            title: 'Issue Submitted',
            description: 'Analyzed by Vision Agent and registered successfully.',
            timestamp: new Date(now - 4 * 3600 * 1000).toISOString(),
            actor: 'AI Agent'
          },
          {
            id: 't2',
            status: 'Verified',
            title: 'Community Verified',
            description: '5 nearby community members confirmed this issue.',
            timestamp: new Date(now - 3 * 3600 * 1000).toISOString(),
            actor: 'System'
          },
          {
            id: 't3',
            status: 'In Progress',
            title: 'Dispatched Crew',
            description: 'Water Department dispatched an emergency repair crew to isolate the main line break.',
            timestamp: new Date(now - 2 * 3600 * 1000).toISOString(),
            actor: 'Water Department'
          }
        ]
      },
      {
        id: 'issue_02',
        title: 'Hazardous Massive Pothole in Active Transit Lane',
        description: 'A deep, jagged pothole measuring about 2.5 feet wide and 8 inches deep in the center lane of Geary Blvd. Multiple drivers had to swerve abruptly, almost hitting adjacent cars.',
        category: 'Potholes',
        severity: 'High',
        priority: 'High',
        priorityScore: 78,
        status: 'Reported',
        imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
        location: { lat: 37.7808, lng: -122.4376 },
        address: 'Geary Blvd & Fillmore St, San Francisco, CA 94115',
        reporterId: 'user_sarah',
        reporterName: 'Sarah Jenkins',
        department: 'Public Works',
        createdAt: new Date(now - 12 * 3600 * 1000).toISOString(),
        updatedAt: new Date(now - 12 * 3600 * 1000).toISOString(),
        votesCount: 8,
        upvotes: ['user_alex', 'temp_04', 'temp_05'],
        downvotes: [],
        commentsCount: 1,
        confidence: 94,
        timeline: [
          {
            id: 't1',
            status: 'Reported',
            title: 'Issue Created',
            description: 'Pothole detected on Geary Blvd. Priority assigned to Public Works.',
            timestamp: new Date(now - 12 * 3600 * 1000).toISOString(),
            actor: 'AI Agent'
          }
        ]
      },
      {
        id: 'issue_03',
        title: 'Damaged Electric Grid Pole with Sparking Wires',
        description: 'A wood utility pole has been partially hit or damaged, causing wires to hang low and occasionally spark near a bus stop. Wind causes the wires to swing.',
        category: 'Public safety hazards',
        severity: 'Critical',
        priority: 'Critical',
        priorityScore: 95,
        status: 'Reported',
        imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=600',
        location: { lat: 37.7554, lng: -122.4124 },
        address: 'Mission St & 24th St, San Francisco, CA 94110',
        reporterId: 'user_marcus',
        reporterName: 'Marcus Vance',
        department: 'Electricity Department',
        createdAt: new Date(now - 30 * 60 * 1000).toISOString(), // 30 min ago
        updatedAt: new Date(now - 30 * 60 * 1000).toISOString(),
        votesCount: 24,
        upvotes: ['user_alex', 'user_sarah', 'temp_06', 'temp_07', 'temp_08'],
        downvotes: [],
        commentsCount: 4,
        confidence: 99,
        timeline: [
          {
            id: 't1',
            status: 'Reported',
            title: 'Emergency Alarm Triggered',
            description: 'Severe electrical sparking hazard detected. Priority elevated to maximum. Electrical Grid supervisor alerted.',
            timestamp: new Date(now - 30 * 60 * 1000).toISOString(),
            actor: 'AI Agent'
          }
        ]
      },
      {
        id: 'issue_04',
        title: 'Broken Streetlight Near Primary School Crosswalk',
        description: 'The street lamp at this intersection is completely dark. It has been out for at least 5 days, making it extremely dark and dangerous for children participating in after-school events.',
        category: 'Broken streetlights',
        severity: 'Medium',
        priority: 'High',
        priorityScore: 72,
        status: 'Overdue', // Simulate overdue
        imageUrl: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&q=80&w=600',
        location: { lat: 37.7712, lng: -122.4452 },
        address: 'Haight St & Cole St, San Francisco, CA 94117',
        reporterId: 'user_alex',
        reporterName: 'Alex Rivers',
        department: 'Electricity Department',
        createdAt: new Date(now - 15 * 24 * 3600 * 1000).toISOString(), // 15 days ago
        updatedAt: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
        votesCount: 14,
        upvotes: ['user_marcus', 'user_sarah', 'temp_09'],
        downvotes: [],
        commentsCount: 2,
        confidence: 91,
        timeline: [
          {
            id: 't1',
            status: 'Reported',
            title: 'Report Registered',
            description: 'Broken lamp reported.',
            timestamp: new Date(now - 15 * 24 * 3600 * 1000).toISOString(),
            actor: 'AI Agent'
          },
          {
            id: 't2',
            status: 'Overdue',
            title: 'Escalation Alert',
            description: 'Issue unresolved after 14 days. Resolution Agent auto-flagged this as Overdue and escalated priority due to school proximity.',
            timestamp: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
            actor: 'AI Agent'
          }
        ]
      },
      {
        id: 'issue_05',
        title: 'Illegal Chemical and Trash Dumping on Public Sidewalk',
        description: 'Someone dumped several old paint cans, car batteries, and large piles of construction waste blocking the entire sidewalk and leaking fluid into the storm drain.',
        category: 'Illegal dumping',
        severity: 'High',
        priority: 'High',
        priorityScore: 82,
        status: 'Resolved',
        imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
        location: { lat: 37.7884, lng: -122.4012 },
        address: 'Market St & 3rd St, San Francisco, CA 94103',
        reporterId: 'user_marcus',
        reporterName: 'Marcus Vance',
        department: 'Sanitation',
        createdAt: new Date(now - 5 * 24 * 3600 * 1000).toISOString(), // 5 days ago
        updatedAt: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
        votesCount: 15,
        upvotes: ['user_alex', 'user_sarah'],
        downvotes: [],
        commentsCount: 2,
        confidence: 97,
        timeline: [
          {
            id: 't1',
            status: 'Reported',
            title: 'Dumping Incident Reported',
            description: 'Vision Agent identified hazardous battery acids.',
            timestamp: new Date(now - 5 * 24 * 3600 * 1000).toISOString(),
            actor: 'AI Agent'
          },
          {
            id: 't2',
            status: 'Verified',
            title: 'Verified',
            description: 'Verified with high confidence score.',
            timestamp: new Date(now - 4 * 24 * 3600 * 1000).toISOString(),
            actor: 'System'
          },
          {
            id: 't3',
            status: 'In Progress',
            title: 'Cleanup Dispatched',
            description: 'Sanitation hazmat division assigned.',
            timestamp: new Date(now - 3 * 24 * 3600 * 1000).toISOString(),
            actor: 'Sanitation'
          },
          {
            id: 't4',
            status: 'Resolved',
            title: 'Sidewalk Fully Cleared',
            description: 'All chemicals and batteries safely removed and recycled. Street washed down.',
            timestamp: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
            actor: 'Sanitation'
          }
        ]
      },
      {
        id: 'issue_06',
        title: 'Overfilled Public Garbage Dumpsters',
        description: 'Three large trash bins are overflowing onto the pavement. Crows and raccoons are scattering garbage everywhere, causing foul odors.',
        category: 'Garbage overflow',
        severity: 'Medium',
        priority: 'Medium',
        priorityScore: 56,
        status: 'Verified',
        imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&q=80&w=600',
        location: { lat: 37.7492, lng: -122.4194 },
        address: 'Mission District, San Francisco, CA',
        reporterId: 'user_sarah',
        reporterName: 'Sarah Jenkins',
        department: 'Sanitation',
        createdAt: new Date(now - 2 * 24 * 3600 * 1000).toISOString(),
        updatedAt: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
        votesCount: 10,
        upvotes: ['user_marcus'],
        downvotes: [],
        commentsCount: 0,
        confidence: 89,
        timeline: [
          {
            id: 't1',
            status: 'Reported',
            title: 'Reported',
            description: 'Garbage overflow logged.',
            timestamp: new Date(now - 2 * 24 * 3600 * 1000).toISOString(),
            actor: 'AI Agent'
          },
          {
            id: 't2',
            status: 'Verified',
            title: 'Status Updated to Verified',
            description: 'Sufficient local upvotes triggered Verification.',
            timestamp: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
            actor: 'System'
          }
        ]
      },
      {
        id: 'issue_07',
        title: 'Large Fallen Tree Limb Blocking Bike Lane',
        description: 'A heavy eucalyptus limb snapped off and is fully blocking the westbound bike path on Oak St. Cyclists are forced into high-speed auto traffic.',
        category: 'Fallen trees',
        severity: 'High',
        priority: 'High',
        priorityScore: 74,
        status: 'Reported',
        imageUrl: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&q=80&w=600',
        location: { lat: 37.7738, lng: -122.4312 },
        address: 'Oak St & Divisadero St, San Francisco, CA 94117',
        reporterId: 'user_alex',
        reporterName: 'Alex Rivers',
        department: 'Forestry Department',
        createdAt: new Date(now - 5 * 3600 * 1000).toISOString(),
        updatedAt: new Date(now - 5 * 3600 * 1000).toISOString(),
        votesCount: 5,
        upvotes: ['user_marcus'],
        downvotes: [],
        commentsCount: 1,
        confidence: 95,
        timeline: [
          {
            id: 't1',
            status: 'Reported',
            title: 'Fallen Tree Limb Logged',
            description: 'Analyzed by Vision Agent and matched to Forestry.',
            timestamp: new Date(now - 5 * 3600 * 1000).toISOString(),
            actor: 'AI Agent'
          }
        ]
      }
    ];

    for (const issue of mockIssues) {
      batch.set(doc(db, 'civic_issues', issue.id), issue);
    }

    // Seed Demo Comments
    const mockComments: Comment[] = [
      {
        id: 'comment_01',
        issueId: 'issue_01',
        userId: 'user_sarah',
        userName: 'Sarah Jenkins',
        content: 'Unbelievable amount of water! The street looks like a canal. Please avoid Valencia St.',
        createdAt: new Date(now - 3.5 * 3600 * 1000).toISOString()
      },
      {
        id: 'comment_02',
        issueId: 'issue_01',
        userId: 'user_marcus',
        userName: 'Marcus Vance',
        content: 'I live nearby and called the municipal line too, glad the AI system picked this up and dispatched teams so quickly.',
        createdAt: new Date(now - 2.5 * 3600 * 1000).toISOString()
      },
      {
        id: 'comment_03',
        issueId: 'issue_03',
        userId: 'user_alex',
        userName: 'Alex Rivers',
        content: 'Extremely dangerous! Saw a spark fly right onto the metal shelter. I moved away quickly.',
        createdAt: new Date(now - 25 * 60 * 1000).toISOString()
      }
    ];

    for (const c of mockComments) {
      batch.set(doc(db, 'comments', c.id), c);
    }

    // Seed AI Activity Logs
    const mockLogs: ActivityLog[] = [
      {
        id: 'log_01',
        agentName: 'Vision Agent',
        action: 'Analyzed water leakage report on Valencia St.',
        timestamp: new Date(now - 4 * 3600 * 1000).toISOString(),
        issueId: 'issue_01',
        issueTitle: 'Deep Water Line Rupture with Severe Road Flooding',
        details: 'Confidence: 96%. Severity: Critical. Classified under "Water leakage". Auto-dispatched to Water Department.',
        status: 'success'
      },
      {
        id: 'log_02',
        agentName: 'Scout Agent',
        action: 'Evaluated Valencia St area for duplicate reports',
        timestamp: new Date(now - 3.9 * 3600 * 1000).toISOString(),
        issueId: 'issue_01',
        issueTitle: 'Deep Water Line Rupture with Severe Road Flooding',
        details: 'Checked 500m radius. Found 0 existing duplicates. Created fresh ticket.',
        status: 'info'
      },
      {
        id: 'log_03',
        agentName: 'Priority Agent',
        action: 'Assessed priority score for Geary Blvd Pothole',
        timestamp: new Date(now - 12 * 3600 * 1000).toISOString(),
        issueId: 'issue_02',
        issueTitle: 'Hazardous Massive Pothole in Active Transit Lane',
        details: 'Traffic Density: High. Proximity to transit lane: 0m. Score: 78/100 (HIGH).',
        status: 'info'
      },
      {
        id: 'log_04',
        agentName: 'Resolution Agent',
        action: 'Escalated broken streetlight on Haight St',
        timestamp: new Date(now - 1 * 24 * 3600 * 1000).toISOString(),
        issueId: 'issue_04',
        issueTitle: 'Broken Streetlight Near Primary School Crosswalk',
        details: 'Passed 14-day resolution threshold. Marked as OVERDUE. Dispatched automatic priority booster (+15) due to school proximity.',
        status: 'warning'
      },
      {
        id: 'log_05',
        agentName: 'Insight Agent',
        action: 'Generated Daily City Infrastructure Summary',
        timestamp: new Date(now - 1 * 3600 * 1000).toISOString(),
        details: 'Identified Water Leakage spike (+24%) in Ward 3. Predicted structural risk at Mission corridor due to aging mainlines.',
        status: 'success'
      }
    ];

    for (const l of mockLogs) {
      batch.set(doc(db, 'activity_logs', l.id), l);
    }

    // Seed Default Notifications for Demo User
    const mockNotifications: Notification[] = [
      {
        id: 'notif_01',
        userId: 'user_alex',
        title: 'Issue Status Updated',
        message: 'Your report "Deep Water Line Rupture" has been updated to IN PROGRESS. A repair team is dispatched.',
        createdAt: new Date(now - 2 * 3600 * 1000).toISOString(),
        read: false,
        issueId: 'issue_01'
      },
      {
        id: 'notif_02',
        userId: 'user_alex',
        title: 'New Verification Nearby',
        message: 'A pothole has been reported near Valencia St. Tap to verify if you are in the area.',
        createdAt: new Date(now - 1 * 3600 * 1000).toISOString(),
        read: false,
        issueId: 'issue_02'
      }
    ];

    for (const n of mockNotifications) {
      batch.set(doc(db, 'notifications', n.id), n);
    }

    await batch.commit();
    console.log('Demo data successfully seeded to Firestore!');
  } catch (error) {
    console.error('Error seeding demo data:', error);
  }
}
