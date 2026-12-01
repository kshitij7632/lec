/**
 * Centralized Event & Content Configuration for Lakshya Excellence Challenge (LEC)
 * Edit values here to update dates, registration status, class details, and placeholders
 * across the entire website without touching HTML or application logic.
 */
(function (global) {
    "use strict";

    const LEC_CONFIG = {
        edition: "2027",
        brandName: "Lakshya Excellence Challenge",
        shortName: "LEC",
        poweredBy: "Lakshya Private Tuitions",
        tagline: "IDENTIFY TALENT. REWARD EXCELLENCE. INSPIRE FUTURES.",

        // Status flags (set examDate to an ISO string like "2027-02-14T09:00:00+05:30" when confirmed)
        registrationOpen: false,
        examDate: null,
        registrationDeadline: null,
        examMode: "To Be Announced",
        scholarshipDetailsFinalized: false,
        rankingsAvailable: false,
        prototypeMode: true,

        eligibleClasses: [8, 9, 10, 11, 12],

        // Announcement ticker items
        tickerItems: [
            "REGISTRATIONS OPENING SOON",
            "CLASS 8 — CLASS 9 — CLASS 10 — CLASS 11 — CLASS 12",
            "LAKSHYA EXCELLENCE CHALLENGE · EDITION 2027",
            "OPEN TO LAKSHYA & NON-LAKSHYA STUDENTS",
            "MERIT RECOGNITION & SCHOLARSHIP OPPORTUNITIES"
        ],

        // Class categories data
        classDetails: {
            8: {
                code: "CLASS 08",
                label: "Foundation Tier",
                headline: "Building Analytical Momentum",
                description:
                    "Designed for Class 8 students ready to test foundational concepts in academic subjects and logical reasoning beyond standard school assessments.",
                focusAreas: [
                    "Core Academic Concepts (Class 8 Standard)",
                    "Logical & Analytical Reasoning",
                    "Pattern Recognition & Problem Solving"
                ],
                statusNote: "Detailed syllabus and paper pattern will be announced prior to registration."
            },
            9: {
                code: "CLASS 09",
                label: "Intermediate Tier",
                headline: "Sharpening Conceptual Depth",
                description:
                    "Challenges Class 9 students on conceptual clarity, quantitative thinking, and multi-step reasoning against peers across schools.",
                focusAreas: [
                    "Academic Subjects (Class 9 Standard)",
                    "Quantitative & Logical Reasoning",
                    "Applied Problem Solving"
                ],
                statusNote: "Detailed syllabus and paper pattern will be announced prior to registration."
            },
            10: {
                code: "CLASS 10",
                label: "Milestone Tier",
                headline: "Testing Readiness Under Pressure",
                description:
                    "Evaluates Class 10 students on academic mastery, speed, accuracy, and structured reasoning in a competitive examination setting.",
                focusAreas: [
                    "Academic Subjects (Class 10 Standard)",
                    "High-Order Logical Reasoning",
                    "Time-Bound Analytical Application"
                ],
                statusNote: "Detailed syllabus and paper pattern will be announced prior to registration."
            },
            11: {
                code: "CLASS 11",
                label: "Senior Tier I",
                headline: "Stream-Aligned Academic Rigor",
                description:
                    "Tailored for Class 11 students to benchmark their subject command and analytical precision, subject to the final examination structure.",
                focusAreas: [
                    "Stream / Subject-Specific Challenges",
                    "Conceptual & Quantitative Depth",
                    "Competitive Problem Solving"
                ],
                statusNote: "Stream options and final examination structure will be announced soon."
            },
            12: {
                code: "CLASS 12",
                label: "Senior Tier II",
                headline: "Peak Competitive Benchmark",
                description:
                    "The flagship challenge for Class 12 students to demonstrate academic excellence, earn top-tier recognition, and compete for merit opportunities.",
                focusAreas: [
                    "Stream / Subject-Specific Mastery",
                    "Complex Multi-Concept Reasoning",
                    "Precision Under Competitive Conditions"
                ],
                statusNote: "Stream options and final examination structure will be announced soon."
            }
        },

        // Competition format briefing blocks
        competitionFormat: [
            {
                key: "mode",
                label: "Examination Mode",
                value: "To Be Announced",
                detail: "Offline / Online / Hybrid structure will be confirmed in the official guidelines."
            },
            {
                key: "duration",
                label: "Duration",
                value: "Coming Soon",
                detail: "Standardized time window tailored for focused, fair assessment."
            },
            {
                key: "format",
                label: "Question Format",
                value: "To Be Announced",
                detail: "Structured to evaluate conceptual understanding and logical reasoning."
            },
            {
                key: "subjects",
                label: "Subjects Covered",
                value: "Grade-Wise",
                detail: "Academic subjects & reasoning for Classes 8–10; stream-aligned for Classes 11–12."
            },
            {
                key: "marking",
                label: "Marking Scheme",
                value: "To Be Announced",
                detail: "Transparent scoring criteria published ahead of the examination."
            },
            {
                key: "date",
                label: "Examination Date",
                value: "Edition 2027 · TBA",
                detail: "Official schedule will be notified to all registered candidates."
            }
        ],

        // Scholarships & awards tiers (no invented amounts or false guarantees)
        scholarshipTiers: [
            {
                rank: "01",
                badge: "GOLD TIER",
                title: "TOP PERFORMER",
                subtitle: "Rank 1 in Each Standard",
                awardPlaceholder: "Top Merit Scholarship & Honour",
                detail: "Highest academic distinction for the #1 ranked student in each eligible class, subject to final scholarship guidelines.",
                featured: true
            },
            {
                rank: "02",
                badge: "SILVER TIER",
                title: "SECOND RANK",
                subtitle: "Rank 2 in Each Standard",
                awardPlaceholder: "Merit Scholarship & Distinction",
                detail: "Awarded to the second-highest scorer in each class for exceptional analytical and academic performance.",
                featured: true
            },
            {
                rank: "03",
                badge: "BRONZE TIER",
                title: "THIRD RANK",
                subtitle: "Rank 3 in Each Standard",
                awardPlaceholder: "Merit Scholarship & Recognition",
                detail: "Recognizes the third-place achiever in each class with merit-based scholarship opportunities.",
                featured: true
            },
            {
                rank: "10",
                badge: "HONOUR ROLL",
                title: "TOP 10 ACHIEVERS",
                subtitle: "Ranks 4–10 per Class",
                awardPlaceholder: "Scholarship Eligibility & Certificate",
                detail: "Merit recognition and scholarship consideration for top-decile performers across participating schools.",
                featured: false
            },
            {
                rank: "M",
                badge: "MERIT",
                title: "MERIT SCHOLARS",
                subtitle: "High-Percentile Qualifiers",
                awardPlaceholder: "Merit Certificate & Opportunity",
                detail: "Recognition for students demonstrating strong subject command and problem-solving capability.",
                featured: false
            },
            {
                rank: "P",
                badge: "OFFICIAL",
                title: "PARTICIPATION RECOGNITION",
                subtitle: "All Verified Examinees",
                awardPlaceholder: "Official Performance Record",
                detail: "Every participant receives an official participation acknowledgment and competitive benchmark.",
                featured: false
            }
        ],

        // Sample demo leaderboard (strictly labeled as sample preview, never real students)
        sampleLeaderboard: {
            8: [
                { rank: 1, name: "Sample Candidate A", school: "Demo Institution · Class 8", score: "96.5%" },
                { rank: 2, name: "Sample Candidate B", school: "Demo Institution · Class 8", score: "94.0%" },
                { rank: 3, name: "Sample Candidate C", school: "Demo Institution · Class 8", score: "92.5%" },
                { rank: 4, name: "Sample Candidate D", school: "Demo Institution · Class 8", score: "89.0%" },
                { rank: 5, name: "Sample Candidate E", school: "Demo Institution · Class 8", score: "87.5%" }
            ],
            9: [
                { rank: 1, name: "Sample Candidate F", school: "Demo Institution · Class 9", score: "97.0%" },
                { rank: 2, name: "Sample Candidate G", school: "Demo Institution · Class 9", score: "95.0%" },
                { rank: 3, name: "Sample Candidate H", school: "Demo Institution · Class 9", score: "93.0%" },
                { rank: 4, name: "Sample Candidate I", school: "Demo Institution · Class 9", score: "90.5%" },
                { rank: 5, name: "Sample Candidate J", school: "Demo Institution · Class 9", score: "88.0%" }
            ],
            10: [
                { rank: 1, name: "Sample Candidate K", school: "Demo Institution · Class 10", score: "98.0%" },
                { rank: 2, name: "Sample Candidate L", school: "Demo Institution · Class 10", score: "95.5%" },
                { rank: 3, name: "Sample Candidate M", school: "Demo Institution · Class 10", score: "94.0%" },
                { rank: 4, name: "Sample Candidate N", school: "Demo Institution · Class 10", score: "91.0%" },
                { rank: 5, name: "Sample Candidate O", school: "Demo Institution · Class 10", score: "89.5%" }
            ],
            11: [
                { rank: 1, name: "Sample Candidate P", school: "Demo Institution · Class 11", score: "96.0%" },
                { rank: 2, name: "Sample Candidate Q", school: "Demo Institution · Class 11", score: "93.5%" },
                { rank: 3, name: "Sample Candidate R", school: "Demo Institution · Class 11", score: "91.5%" },
                { rank: 4, name: "Sample Candidate S", school: "Demo Institution · Class 11", score: "88.5%" },
                { rank: 5, name: "Sample Candidate T", school: "Demo Institution · Class 11", score: "86.0%" }
            ],
            12: [
                { rank: 1, name: "Sample Candidate U", school: "Demo Institution · Class 12", score: "97.5%" },
                { rank: 2, name: "Sample Candidate V", school: "Demo Institution · Class 12", score: "95.0%" },
                { rank: 3, name: "Sample Candidate W", school: "Demo Institution · Class 12", score: "93.5%" },
                { rank: 4, name: "Sample Candidate X", school: "Demo Institution · Class 12", score: "90.0%" },
                { rank: 5, name: "Sample Candidate Y", school: "Demo Institution · Class 12", score: "88.5%" }
            ]
        },

        // FAQ items
        faqs: [
            {
                q: "What is the Lakshya Excellence Challenge (LEC)?",
                a: "Lakshya Excellence Challenge (LEC) is an academic talent hunt and scholarship competition powered by Lakshya Private Tuitions for students in Classes 8 through 12. It is designed to test conceptual clarity, logical reasoning, and competitive readiness."
            },
            {
                q: "Who can participate in LEC 2027?",
                a: "Any eligible student currently studying in Class 8, 9, 10, 11, or 12 can participate, subject to the final registration guidelines."
            },
            {
                q: "Is the challenge open to non-Lakshya students?",
                a: "Yes. LEC is open to students from all schools and institutions—not just existing Lakshya Private Tuitions students."
            },
            {
                q: "How do I register for the competition?",
                a: "You can complete the multi-step registration form on our Registration page. Note that while the current website is in preview/prototype mode, official registration dates and confirmation workflows will be activated once registration opens."
            },
            {
                q: "What is the examination pattern and syllabus?",
                a: "Classes 8, 9, and 10 are assessed on grade-appropriate academic subjects and logical reasoning. Classes 11 and 12 face stream/subject-specific challenges. Exact paper duration, marking scheme, and syllabus details will be announced soon."
            },
            {
                q: "Will scholarships and awards be given?",
                a: "Yes, merit-based scholarships, rank recognition, and certificates are planned for top performers and merit qualifiers. Specific scholarship percentages and criteria will be published in the official guidelines."
            },
            {
                q: "When will the examination take place?",
                a: "The official LEC 2027 examination date is currently To Be Announced. Once confirmed, the live countdown and schedule will update here automatically."
            },
            {
                q: "How will results and rankings be announced?",
                a: "Official results and standard-wise leaderboards will be published on this platform after the examination is conducted and evaluated."
            }
        ],

        // Contact & Social placeholders (never invent fake numbers/URLs)
        contactEmail: "Contact details to be announced",
        contactPhone: "Helpline to be announced",
        contactAddress: "Lakshya Private Tuitions · Official Address TBA",
        socialLinks: {
            instagram: null
        }
    };

    global.LEC_CONFIG = LEC_CONFIG;
})(window);
