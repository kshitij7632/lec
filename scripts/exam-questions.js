/**
 * LEC 2027 Prototype Question Bank (20 Sample Questions)
 * Subjects: Mathematics, Science, Logical Reasoning, General Aptitude
 * Marking Scheme (Demo): +4 marks per correct answer, 0 negative marking.
 */
(function (global) {
    "use strict";

    const EXAM_META = {
        totalQuestions: 20,
        durationMinutes: 20,
        marksPerQuestion: 4,
        maxMarks: 80
    };

    const BASE_QUESTIONS = [
        // --- MATHEMATICS (1 - 5) ---
        {
            id: 1,
            subject: "Mathematics",
            question: "If 3x + 7 = 22, what is the value of 6x - 5?",
            options: ["20", "25", "30", "35"],
            correctIndex: 1,
            explanation: "From 3x + 7 = 22, we get 3x = 15, so x = 5. Substituting x = 5 into 6x - 5 gives 6(5) - 5 = 30 - 5 = 25."
        },
        {
            id: 2,
            subject: "Mathematics",
            question: "A rectangle has a perimeter of 56 cm. If its length is 4 cm more than its breadth, what is its area?",
            options: ["180 cm²", "192 cm²", "196 cm²", "204 cm²"],
            correctIndex: 1,
            explanation: "2(l + b) = 56 → l + b = 28. Since l = b + 4, 2b + 4 = 28 → b = 12 cm and l = 16 cm. Area = 16 × 12 = 192 cm²."
        },
        {
            id: 3,
            subject: "Mathematics",
            question: "What is the compound interest on ₹10,000 for 2 years at 10% per annum, compounded annually?",
            options: ["₹2,000", "₹2,050", "₹2,100", "₹2,200"],
            correctIndex: 2,
            explanation: "Amount = 10,000 × (1.10)² = 10,000 × 1.21 = ₹12,100. Compound Interest = 12,100 - 10,000 = ₹2,100."
        },
        {
            id: 4,
            subject: "Mathematics",
            question: "If the average of five consecutive even numbers is 24, what is the largest of these numbers?",
            options: ["26", "28", "30", "32"],
            correctIndex: 1,
            explanation: "For 5 consecutive even numbers, the average equals the middle (3rd) number, which is 24. The numbers are 20, 22, 24, 26, 28. Largest = 28."
        },
        {
            id: 5,
            subject: "Mathematics",
            question: "A train 150 m long passes a stationary pole in 10 seconds. What is its speed in km/h?",
            options: ["45 km/h", "50 km/h", "54 km/h", "60 km/h"],
            correctIndex: 2,
            explanation: "Speed = 150 / 10 = 15 m/s. Converting to km/h: 15 × (18/5) = 54 km/h."
        },

        // --- SCIENCE (6 - 10) ---
        {
            id: 6,
            subject: "Science",
            question: "Which physical quantity is measured in Newton-seconds (N·s)?",
            options: ["Work", "Power", "Impulse", "Pressure"],
            correctIndex: 2,
            explanation: "Impulse = Force × Time, so its SI unit is Newton-second (N·s), which is also equivalent to kg·m/s (change in momentum)."
        },
        {
            id: 7,
            subject: "Science",
            question: "What is the pH value of a neutral aqueous solution at 25°C?",
            options: ["0", "5", "7", "14"],
            correctIndex: 2,
            explanation: "At 25°C, pure water has equal concentrations of H⁺ and OH⁻ ions (10⁻⁷ M), giving a neutral pH of 7."
        },
        {
            id: 8,
            subject: "Science",
            question: "Which organelle is primarily responsible for ATP synthesis through cellular respiration in eukaryotic cells?",
            options: ["Golgi apparatus", "Mitochondria", "Ribosome", "Lysosome"],
            correctIndex: 1,
            explanation: "Mitochondria generate most of the cell's supply of adenosine triphosphate (ATP) via aerobic respiration."
        },
        {
            id: 9,
            subject: "Science",
            question: "If a resistor of 12 Ω carries a steady current of 2 A, what is the potential difference across it?",
            options: ["6 V", "14 V", "24 V", "48 V"],
            correctIndex: 2,
            explanation: "By Ohm's Law, V = I × R = 2 A × 12 Ω = 24 V."
        },
        {
            id: 10,
            subject: "Science",
            question: "Which gas makes up approximately 78% of Earth's dry atmosphere by volume?",
            options: ["Oxygen", "Carbon dioxide", "Argon", "Nitrogen"],
            correctIndex: 3,
            explanation: "Earth's dry atmosphere consists of roughly 78.08% nitrogen, 20.95% oxygen, 0.93% argon, and trace gases."
        },

        // --- LOGICAL REASONING (11 - 15) ---
        {
            id: 11,
            subject: "Logical Reasoning",
            question: "Find the next number in the sequence: 3, 7, 15, 31, 63, ___",
            options: ["95", "125", "127", "131"],
            correctIndex: 2,
            explanation: "Each term follows the rule (previous term × 2) + 1: 63 × 2 + 1 = 127."
        },
        {
            id: 12,
            subject: "Logical Reasoning",
            question: "In a certain code, 'LAKSHYA' is written as 'MBLTIZB'. How is 'TALENT' written in that code?",
            options: ["UBMFOV", "UBMFOU", "UBMFPU", "TBMFOU"],
            correctIndex: 1,
            explanation: "Each letter is shifted forward by +1 in the alphabet: T→U, A→B, L→M, E→F, N→O, T→U → UBMFOU."
        },
        {
            id: 13,
            subject: "Logical Reasoning",
            question: "Pointing to a photograph, Rohan says, 'He is the only son of my father's father.' How is the person in the photograph related to Rohan?",
            options: ["Brother", "Uncle", "Father", "Grandfather"],
            correctIndex: 2,
            explanation: "Rohan's father's father is his paternal grandfather. The grandfather's only son is Rohan's father."
        },
        {
            id: 14,
            subject: "Logical Reasoning",
            question: "A person walks 6 km North, then turns right and walks 8 km East. How far is the person from the starting point?",
            options: ["10 km", "12 km", "14 km", "48 km"],
            correctIndex: 0,
            explanation: "By the Pythagorean theorem, displacement = √(6² + 8²) = √(36 + 64) = √100 = 10 km."
        },
        {
            id: 15,
            subject: "Logical Reasoning",
            question: "If all Pens are Books and some Books are Notebooks, which conclusion is definitely true?",
            options: [
                "All Pens are Notebooks",
                "Some Books are Pens",
                "No Pen is a Notebook",
                "All Notebooks are Books"
            ],
            correctIndex: 1,
            explanation: "Since all Pens are Books, the set of Pens is a subset of Books; therefore, some Books are definitely Pens."
        },

        // --- GENERAL APTITUDE (16 - 20) ---
        {
            id: 16,
            subject: "General Aptitude",
            question: "If 12 workers can complete a project in 15 days, how many days will 18 workers take working at the same rate?",
            options: ["8 days", "10 days", "12 days", "22.5 days"],
            correctIndex: 1,
            explanation: "Total work = 12 × 15 = 180 worker-days. For 18 workers, days = 180 / 18 = 10 days."
        },
        {
            id: 17,
            subject: "General Aptitude",
            question: "A student scored 72, 84, 78, and 86 in four tests. What score is needed in the 5th test to achieve an overall average of 82?",
            options: ["86", "88", "90", "92"],
            correctIndex: 2,
            explanation: "Required total for 5 tests = 82 × 5 = 410. Current sum = 72 + 84 + 78 + 86 = 320. Needed = 410 - 320 = 90."
        },
        {
            id: 18,
            subject: "General Aptitude",
            question: "A book priced at ₹400 is sold at a 15% discount. What is the selling price?",
            options: ["₹320", "₹340", "₹350", "₹360"],
            correctIndex: 1,
            explanation: "15% of 400 = 60. Selling price = 400 - 60 = ₹340."
        },
        {
            id: 19,
            subject: "General Aptitude",
            question: "In a class of 40 students, 65% opted for Mathematics and the rest opted for Biology only. How many students opted for Biology only?",
            options: ["12", "14", "16", "26"],
            correctIndex: 1,
            explanation: "Biology-only percentage = 100% - 65% = 35%. 35% of 40 = 0.35 × 40 = 14 students."
        },
        {
            id: 20,
            subject: "General Aptitude",
            question: "What is the angle between the hour hand and the minute hand of a clock at 3:00?",
            options: ["60°", "75°", "90°", "120°"],
            correctIndex: 2,
            explanation: "At 3:00, the minute hand is at 12 and the hour hand is at 3 (one quarter of a 360° circle), forming a 90° angle."
        }
    ];

    // Senior-tier (Classes 11 & 12) adapted questions for Q1 and Q9
    const SENIOR_OVERRIDES = {
        1: {
            id: 1,
            subject: "Mathematics",
            question: "If log₁₀(x) + log₁₀(2) = 2, what is the value of x?",
            options: ["20", "50", "100", "200"],
            correctIndex: 1,
            explanation: "log₁₀(2x) = 2 → 2x = 10² = 100 → x = 50."
        },
        9: {
            id: 9,
            subject: "Science",
            question: "Two resistors of 6 Ω and 3 Ω are connected in parallel. What is their equivalent resistance?",
            options: ["2 Ω", "4.5 Ω", "9 Ω", "18 Ω"],
            correctIndex: 0,
            explanation: "1/R_eq = 1/6 + 1/3 = 3/6 = 1/2 → R_eq = 2 Ω."
        }
    };

    function getQuestionsForClass(studentClass) {
        const cls = Number(studentClass);
        const isSenior = cls >= 11;
        return BASE_QUESTIONS.map((q) => {
            if (isSenior && SENIOR_OVERRIDES[q.id]) {
                return { ...SENIOR_OVERRIDES[q.id] };
            }
            return { ...q };
        });
    }

    global.LEC_EXAM_BANK = {
        EXAM_META,
        getQuestionsForClass,
        BASE_QUESTIONS
    };
})(window);
