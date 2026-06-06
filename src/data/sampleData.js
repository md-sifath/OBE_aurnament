// CLO-PLO Mapping Matrix
export const cloploMapping = {
  courses: [
    {
      id: "CSE101",
      name: "Programming Fundamentals",
      clos: [
        { id: "CLO1", title: "Write basic programs", blooms: "Apply" },
        { id: "CLO2", title: "Understand data types", blooms: "Understand" },
        { id: "CLO3", title: "Debug simple errors", blooms: "Analyze" },
      ],
    },
    {
      id: "CSE201",
      name: "Data Structures",
      clos: [
        { id: "CLO1", title: "Implement linked lists", blooms: "Apply" },
        {
          id: "CLO2",
          title: "Analyze algorithm complexity",
          blooms: "Analyze",
        },
        { id: "CLO3", title: "Design efficient solutions", blooms: "Create" },
      ],
    },
    {
      id: "CSE301",
      name: "Software Engineering",
      clos: [
        { id: "CLO1", title: "Apply SDLC models", blooms: "Apply" },
        { id: "CLO2", title: "Write SRS documents", blooms: "Create" },
        { id: "CLO3", title: "Evaluate software quality", blooms: "Evaluate" },
      ],
    },
  ],

  plos: [
    { id: "PLO1", title: "Engineering Knowledge" },
    { id: "PLO2", title: "Problem Analysis" },
    { id: "PLO3", title: "Design Solutions" },
    { id: "PLO4", title: "Communication Skills" },
    { id: "PLO5", title: "Ethics & Society" },
  ],

  // mapping[courseIndex][cloIndex][ploIndex] = 0(None), 1(Low), 2(Medium), 3(High)
  mapping: [
    // CSE101
    [
      [3, 2, 0, 0, 0], // CLO1
      [2, 1, 0, 0, 0], // CLO2
      [1, 3, 0, 0, 0], // CLO3
    ],
    // CSE201
    [
      [3, 3, 1, 0, 0], // CLO1
      [2, 3, 1, 0, 0], // CLO2
      [1, 2, 3, 0, 0], // CLO3
    ],
    // CSE301
    [
      [1, 1, 3, 2, 1], // CLO1
      [0, 1, 3, 3, 1], // CLO2
      [1, 2, 2, 3, 2], // CLO3
    ],
  ],
};

// Student marks data for attainment calculation
export const studentMarks = [
  {
    courseId: "CSE101",
    courseName: "Programming Fundamentals",
    semester: "Spring 2025",
    totalStudents: 45,
    assessmentWeights: { ct: 0.2, mid: 0.3, final: 0.5 },
    clos: [
      {
        cloId: "CLO1",
        title: "Write basic programs",
        marks: {
          ct: { obtained: 16.5, total: 20 },
          mid: { obtained: 22, total: 30 },
          final: { obtained: 38, total: 50 },
        },
      },
      {
        cloId: "CLO2",
        title: "Understand data types",
        marks: {
          ct: { obtained: 14, total: 20 },
          mid: { obtained: 18, total: 30 },
          final: { obtained: 28, total: 50 },
        },
      },
      {
        cloId: "CLO3",
        title: "Debug simple errors",
        marks: {
          ct: { obtained: 12, total: 20 },
          mid: { obtained: 15, total: 30 },
          final: { obtained: 24, total: 50 },
        },
      },
    ],
  },
  {
    courseId: "CSE201",
    courseName: "Data Structures",
    semester: "Spring 2025",
    totalStudents: 38,
    assessmentWeights: { ct: 0.2, mid: 0.3, final: 0.5 },
    clos: [
      {
        cloId: "CLO1",
        title: "Implement linked lists",
        marks: {
          ct: { obtained: 17, total: 20 },
          mid: { obtained: 24, total: 30 },
          final: { obtained: 41, total: 50 },
        },
      },
      {
        cloId: "CLO2",
        title: "Analyze algorithm complexity",
        marks: {
          ct: { obtained: 13, total: 20 },
          mid: { obtained: 19, total: 30 },
          final: { obtained: 30, total: 50 },
        },
      },
      {
        cloId: "CLO3",
        title: "Design efficient solutions",
        marks: {
          ct: { obtained: 11, total: 20 },
          mid: { obtained: 16, total: 30 },
          final: { obtained: 26, total: 50 },
        },
      },
    ],
  },
  {
    courseId: "CSE301",
    courseName: "Software Engineering",
    semester: "Spring 2025",
    totalStudents: 52,
    assessmentWeights: { ct: 0.2, mid: 0.3, final: 0.5 },
    clos: [
      {
        cloId: "CLO1",
        title: "Apply SDLC models",
        marks: {
          ct: { obtained: 15, total: 20 },
          mid: { obtained: 21, total: 30 },
          final: { obtained: 36, total: 50 },
        },
      },
      {
        cloId: "CLO2",
        title: "Write SRS documents",
        marks: {
          ct: { obtained: 18, total: 20 },
          mid: { obtained: 26, total: 30 },
          final: { obtained: 44, total: 50 },
        },
      },
      {
        cloId: "CLO3",
        title: "Evaluate software quality",
        marks: {
          ct: { obtained: 14, total: 20 },
          mid: { obtained: 20, total: 30 },
          final: { obtained: 32, total: 50 },
        },
      },
    ],
  },
];

// Pre-computed PLO attainment for dashboard summary
export const ploSummary = [
  { plo: "PLO1", title: "Engineering Knowledge", attainment: 76 },
  { plo: "PLO2", title: "Problem Analysis", attainment: 68 },
  { plo: "PLO3", title: "Design Solutions", attainment: 58 },
  { plo: "PLO4", title: "Communication Skills", attainment: 72 },
  { plo: "PLO5", title: "Ethics & Society", attainment: 45 },
];

// CSV Template for faculty download
export const csvTemplate = `clo_id,clo_title,blooms_level,ct_obtained,ct_total,mid_obtained,mid_total,final_obtained,final_total
CLO1,Write basic programs,Apply,16.5,20,22,30,38,50
CLO2,Understand data types,Understand,14,20,18,30,28,50
CLO3,Debug simple errors,Analyze,12,20,15,30,24,50`;

export const courseInfo = {
  weights: { ct: 0.2, mid: 0.3, final: 0.5 },
  threshold: { good: 70, warning: 60 },
};
