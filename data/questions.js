/**
 * Sample Practice Question Bank (Classes 2 to 12)
 * Compatible with direct local browser opening (file://) AND Vercel static hosting (https://).
 */
(function (Lumina) {
  'use strict';

  const QUESTION_SOURCE_LABEL = 'Sample Practice Questions • Configurable DAV Syllabus Framework';
  const CUSTOM_CHAPTER_QUESTIONS = {};

  const SAMPLE_QUESTION_BANK = [
    /* PRIMARY WING (Classes 2 - 5) */
    {
      id: 'pri-math-1', band: 'primary', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'What is the place value of 7 in the number 472?',
      options: ['7', '70', '700', '47'],
      correctIndex: 1,
      explanation: 'In 472, the digit 7 is in the tens place, so its place value is 7 × 10 = 70.'
    },
    {
      id: 'pri-math-2', band: 'primary', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'Which number comes next in the pattern: 15, 20, 25, 30, ___?',
      options: ['32', '35', '40', '45'],
      correctIndex: 1,
      explanation: 'Each number increases by 5 (skip counting by 5s), so 30 + 5 = 35.'
    },
    {
      id: 'pri-math-3', band: 'primary', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'A notebook costs ₹45 and a pencil box costs ₹38. What is the total cost?',
      options: ['₹73', '₹83', '₹85', '₹93'],
      correctIndex: 1,
      explanation: 'Adding ₹45 + ₹38: 5 + 8 = 13 (carry 1), and 40 + 30 + 10 = 80, giving ₹83.'
    },
    {
      id: 'pri-math-4', band: 'primary', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'How many corners (vertices) does a solid cube have?',
      options: ['6', '8', '10', '12'],
      correctIndex: 1,
      explanation: 'A cube has 6 square faces, 12 edges, and 8 corners (vertices).'
    },
    {
      id: 'pri-math-5', band: 'primary', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'If 1 metre = 100 centimetres, how many centimetres are in 3 metres 25 centimetres?',
      options: ['305 cm', '325 cm', '235 cm', '3250 cm'],
      correctIndex: 1,
      explanation: '3 metres = 300 cm. Adding 25 cm gives 300 + 25 = 325 cm.'
    },
    {
      id: 'pri-math-6', band: 'primary', subjectId: 'mathematics', difficulty: 'Hard',
      question: 'Riya baked 24 cupcakes and shared one-fourth (1/4) of them with her neighbours. How many cupcakes did she share?',
      options: ['4', '6', '8', '12'],
      correctIndex: 1,
      explanation: 'One-fourth of 24 means dividing 24 into 4 equal parts: 24 ÷ 4 = 6 cupcakes.'
    },
    {
      id: 'pri-math-7', band: 'primary', subjectId: 'mathematics', difficulty: 'Hard',
      question: 'A school library has 9 shelves with 8 storybooks on each shelf. How many storybooks are there altogether?',
      options: ['64', '72', '81', '68'],
      correctIndex: 1,
      explanation: 'Multiplying 9 shelves × 8 books per shelf gives 72 storybooks.'
    },

    {
      id: 'pri-sci-1', band: 'primary', subjectId: 'science', difficulty: 'Easy',
      question: 'Which part of a green plant prepares food using sunlight, water, and air?',
      options: ['Root', 'Leaf', 'Seed', 'Flower'],
      correctIndex: 1,
      explanation: 'Green leaves are called the kitchen of the plant because they make food using sunlight.'
    },
    {
      id: 'pri-sci-2', band: 'primary', subjectId: 'science', difficulty: 'Easy',
      question: 'Animals that eat only plants, fruits, and grass are called:',
      options: ['Carnivores', 'Herbivores', 'Omnivores', 'Scavengers'],
      correctIndex: 1,
      explanation: 'Herbivores (such as cows, deer, and rabbits) eat only plants and plant parts.'
    },
    {
      id: 'pri-sci-3', band: 'primary', subjectId: 'science', difficulty: 'Medium',
      question: 'What happens to liquid water when it is heated and turns into water vapour?',
      options: ['Freezing', 'Evaporation', 'Melting', 'Condensation'],
      correctIndex: 1,
      explanation: 'Evaporation is the process in which liquid water heats up and changes into water vapour.'
    },
    {
      id: 'pri-sci-4', band: 'primary', subjectId: 'science', difficulty: 'Medium',
      question: 'Which organ in our body pumps blood to all parts of the body?',
      options: ['Lungs', 'Heart', 'Stomach', 'Kidneys'],
      correctIndex: 1,
      explanation: 'The heart beats continuously to pump oxygen-rich blood throughout our body.'
    },
    {
      id: 'pri-sci-5', band: 'primary', subjectId: 'science', difficulty: 'Hard',
      question: 'Why do camels have broad, padded feet?',
      options: ['To swim fast in rivers', 'To walk easily on hot desert sand without sinking', 'To climb tall icy mountains', 'To catch insects in trees'],
      correctIndex: 1,
      explanation: 'Broad padded feet spread the camel\'s weight so its feet do not sink into loose desert sand.'
    },
    {
      id: 'pri-sci-6', band: 'primary', subjectId: 'science', difficulty: 'Easy',
      question: 'Which nutrient helps our body grow and repair muscles?',
      options: ['Proteins', 'Water only', 'Salt', 'Chalk'],
      correctIndex: 0,
      explanation: 'Proteins (found in pulses, milk, eggs, and nuts) are body-building nutrients.'
    },

    {
      id: 'pri-eng-1', band: 'primary', subjectId: 'english', difficulty: 'Easy',
      question: 'Choose the correct article: "Aarav saw ___ elephant at the wildlife sanctuary."',
      options: ['a', 'an', 'these', 'many'],
      correctIndex: 1,
      explanation: '"Elephant" begins with a vowel sound (e), so we use the article "an".'
    },
    {
      id: 'pri-eng-2', band: 'primary', subjectId: 'english', difficulty: 'Easy',
      question: 'Which word in the sentence is an action word (verb)? "The joyful birds sing every morning."',
      options: ['joyful', 'birds', 'sing', 'morning'],
      correctIndex: 2,
      explanation: '"Sing" tells us what action the birds perform, making it a verb.'
    },
    {
      id: 'pri-eng-3', band: 'primary', subjectId: 'english', difficulty: 'Medium',
      question: 'What is the opposite (antonym) of the word "Brave"?',
      options: ['Bold', 'Timid', 'Strong', 'Bright'],
      correctIndex: 1,
      explanation: '"Timid" (shy or fearful) is the opposite of "Brave".'
    },
    {
      id: 'pri-eng-4', band: 'primary', subjectId: 'english', difficulty: 'Medium',
      question: 'Choose the correct plural form of the noun "Child":',
      options: ['Childs', 'Childes', 'Children', 'Childrens'],
      correctIndex: 2,
      explanation: '"Children" is the irregular plural form of "Child".'
    },
    {
      id: 'pri-eng-5', band: 'primary', subjectId: 'english', difficulty: 'Hard',
      question: 'Pick the sentence with completely correct punctuation:',
      options: ['where do you live.', 'Where do you live?', 'where do you live?', 'Where do you live!'],
      correctIndex: 1,
      explanation: 'A question begins with a capital letter ("Where") and ends with a question mark ("?").'
    },
    {
      id: 'pri-eng-6', band: 'primary', subjectId: 'english', difficulty: 'Medium',
      question: 'Select the correct pronoun: "Meera loves painting. ___ paints colourful landscapes."',
      options: ['He', 'She', 'They', 'It'],
      correctIndex: 1,
      explanation: '"She" replaces the singular feminine noun "Meera".'
    },

    {
      id: 'pri-hin-1', band: 'primary', subjectId: 'hindi', difficulty: 'Easy',
      question: '"दिन" (Din) शब्द का सही विलोम (उल्टा) शब्द चुनिए:',
      options: ['सुबह (Subah)', 'रात (Raat)', 'शाम (Shaam)', 'दोपहर (Dopahar)'],
      correctIndex: 1,
      explanation: '"दिन" का विलोम शब्द "रात" होता है।'
    },
    {
      id: 'pri-hin-2', band: 'primary', subjectId: 'hindi', difficulty: 'Easy',
      question: 'किसी व्यक्ति, वस्तु, स्थान या भाव के नाम को व्याकरण में क्या कहते हैं?',
      options: ['क्रिया (Kriya)', 'संज्ञा (Sangya)', 'वचन (Vachan)', 'विशेषण (Visheshan)'],
      correctIndex: 1,
      explanation: 'नाम वाले शब्दों को "संज्ञा" (Noun) कहते हैं।'
    },
    {
      id: 'pri-hin-3', band: 'primary', subjectId: 'hindi', difficulty: 'Medium',
      question: '"सूर्य" (Surya) का सही पर्यायवाची (समान अर्थ वाला) शब्द कौन-सा है?',
      options: ['चन्द्रमा (Chandrama)', 'रवि (Ravi)', 'बादल (Baadal)', 'पवन (Pavan)'],
      correctIndex: 1,
      explanation: '"रवि", "दिनकर" और "भानु" सूर्य के पर्यायवाची शब्द हैं।'
    },
    {
      id: 'pri-hin-4', band: 'primary', subjectId: 'hindi', difficulty: 'Medium',
      question: '"पुस्तक" (Pustak) का बहुवचन रूप क्या होगा?',
      options: ['पुस्तकों', 'पुस्तकें', 'पुस्तकाएं', 'पुस्तक'],
      correctIndex: 1,
      explanation: 'एक पुस्तक से अधिक होने पर "पुस्तकें" कहा जाता है।'
    },
    {
      id: 'pri-hin-5', band: 'primary', subjectId: 'hindi', difficulty: 'Hard',
      question: '"नीला आकाश" में "नीला" शब्द व्याकरण की दृष्टि से क्या है?',
      options: ['संज्ञा', 'विशेषण (Visheshan)', 'क्रिया', 'सर्वनाम'],
      correctIndex: 1,
      explanation: '"नीला" शब्द आकाश की विशेषता बता रहा है, इसलिए यह विशेषण है।'
    },
    {
      id: 'pri-hin-6', band: 'primary', subjectId: 'hindi', difficulty: 'Easy',
      question: 'हिन्दी वर्णमाला में स्वरों के बाद आने वाले "क, ख, ग, घ" को क्या कहते हैं?',
      options: ['स्वर', 'व्यंजन (Vyanjan)', 'मात्रा', 'विराम चिह्न'],
      correctIndex: 1,
      explanation: 'क, ख, ग, घ आदि वर्ण "व्यंजन" कहलाते हैं।'
    },

    {
      id: 'pri-cs-1', band: 'primary', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'Which part of a computer is known as the "Brain of the Computer"?',
      options: ['Mouse', 'CPU', 'Speaker', 'Printer'],
      correctIndex: 1,
      explanation: 'CPU (Central Processing Unit) processes all instructions and acts as the computer\'s brain.'
    },
    {
      id: 'pri-cs-2', band: 'primary', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'Which key on the keyboard is the longest key and adds a blank space between words?',
      options: ['Enter Key', 'Spacebar', 'Shift Key', 'Backspace'],
      correctIndex: 1,
      explanation: 'The Spacebar is the longest key at the bottom row of a keyboard.'
    },
    {
      id: 'pri-cs-3', band: 'primary', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'Which of the following is an OUTPUT device that gives paper copies of pictures or text?',
      options: ['Keyboard', 'Microphone', 'Printer', 'Webcam'],
      correctIndex: 2,
      explanation: 'A printer outputs digital text and drawings onto paper.'
    },
    {
      id: 'pri-cs-4', band: 'primary', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'When using a computer at home or school, which habit keeps you safe online?',
      options: ['Sharing passwords with strangers', 'Asking a parent or teacher before clicking unknown links', 'Sitting very close to the screen', 'Eating snacks on the keyboard'],
      correctIndex: 1,
      explanation: 'Checking with a trusted adult before opening unknown links protects you online.'
    },
    {
      id: 'pri-cs-5', band: 'primary', subjectId: 'computer-science', difficulty: 'Hard',
      question: 'Which key moves the cursor to the beginning of the next line while typing a story?',
      options: ['Caps Lock', 'Enter Key', 'Escape Key', 'Delete Key'],
      correctIndex: 1,
      explanation: 'Pressing the Enter key starts a new paragraph or line.'
    },
    {
      id: 'pri-cs-6', band: 'primary', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'A computer mouse and keyboard are examples of:',
      options: ['Input Devices', 'Paper Tools', 'Audio Speakers', 'Cooling Fans'],
      correctIndex: 0,
      explanation: 'We use a mouse and keyboard to give instructions (input) to the computer.'
    },

    {
      id: 'pri-gk-1', band: 'primary', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Which bird is the National Bird of India?',
      options: ['Sparrow', 'Indian Peacock', 'Parrot', 'Swan'],
      correctIndex: 1,
      explanation: 'The Indian Peacock is celebrated as the National Bird of India.'
    },
    {
      id: 'pri-gk-2', band: 'primary', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Which planet in our Solar System is known as the "Red Planet"?',
      options: ['Venus', 'Mars', 'Jupiter', 'Neptune'],
      correctIndex: 1,
      explanation: 'Mars looks reddish because of iron oxide (rust-like dust) on its surface.'
    },
    {
      id: 'pri-gk-3', band: 'primary', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'How many colours are visible in a natural rainbow?',
      options: ['5', '6', '7', '9'],
      correctIndex: 2,
      explanation: 'A rainbow displays 7 colours: Violet, Indigo, Blue, Green, Yellow, Orange, and Red (VIBGYOR).'
    },
    {
      id: 'pri-gk-4', band: 'primary', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'Which ocean is named after India?',
      options: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
      correctIndex: 2,
      explanation: 'The Indian Ocean is the only ocean in the world named after a country.'
    },
    {
      id: 'pri-gk-5', band: 'primary', subjectId: 'general-knowledge', difficulty: 'Hard',
      question: 'Who was the first Prime Minister of independent India?',
      options: ['Sardar Vallabhbhai Patel', 'Pandit Jawaharlal Nehru', 'Dr. Rajendra Prasad', 'Subhas Chandra Bose'],
      correctIndex: 1,
      explanation: 'Pandit Jawaharlal Nehru served as the first Prime Minister of independent India.'
    },
    {
      id: 'pri-gk-6', band: 'primary', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Which festival is widely known as the "Festival of Lights" across India?',
      options: ['Holi', 'Diwali', 'Bihu', 'Onam'],
      correctIndex: 1,
      explanation: 'Diwali celebrates light, goodness, and harmony with diyas and lamps.'
    },

    /* MIDDLE WING (Classes 6 - 8) */
    {
      id: 'mid-math-1', band: 'middle', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'What is the value of (-18) + (+25)?',
      options: ['-43', '-7', '7', '43'],
      correctIndex: 2,
      explanation: 'Since 25 has the larger absolute value and is positive, 25 - 18 = +7.'
    },
    {
      id: 'mid-math-2', band: 'middle', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'Solve for x in the linear equation: 3x - 7 = 14',
      options: ['x = 5', 'x = 7', 'x = 9', 'x = 21'],
      correctIndex: 1,
      explanation: 'Add 7 to both sides: 3x = 21. Divide by 3: x = 7.'
    },
    {
      id: 'mid-math-3', band: 'middle', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'Two angles of a triangle measure 55° and 65°. What is the measure of the third angle?',
      options: ['50°', '60°', '70°', '80°'],
      correctIndex: 1,
      explanation: 'The sum of interior angles of a triangle is 180°. So 180° - (55° + 65°) = 60°.'
    },
    {
      id: 'mid-math-4', band: 'middle', subjectId: 'mathematics', difficulty: 'Hard',
      question: 'A right-angled triangle has perpendicular sides of length 6 cm and 8 cm. What is the length of its hypotenuse?',
      options: ['9 cm', '10 cm', '12 cm', '14 cm'],
      correctIndex: 1,
      explanation: 'By Pythagoras theorem, c² = 6² + 8² = 36 + 64 = 100, so c = √100 = 10 cm.'
    },
    {
      id: 'mid-math-5', band: 'middle', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'Express the fraction 3/5 as a percentage:',
      options: ['35%', '50%', '60%', '75%'],
      correctIndex: 2,
      explanation: '(3/5) × 100% = 3 × 20% = 60%.'
    },
    {
      id: 'mid-math-6', band: 'middle', subjectId: 'mathematics', difficulty: 'Hard',
      question: 'What is the Simple Interest on ₹2,500 at 8% per annum for 3 years?',
      options: ['₹500', '₹600', '₹650', '₹750'],
      correctIndex: 1,
      explanation: 'SI = (P × R × T) / 100 = (2500 × 8 × 3) / 100 = 25 × 24 = ₹600.'
    },

    {
      id: 'mid-sci-1', band: 'middle', subjectId: 'science', difficulty: 'Easy',
      question: 'Which cell organelle is known as the "Powerhouse of the Cell"?',
      options: ['Ribosome', 'Mitochondria', 'Golgi Apparatus', 'Vacuole'],
      correctIndex: 1,
      explanation: 'Mitochondria release energy in the form of ATP through cellular respiration.'
    },
    {
      id: 'mid-sci-2', band: 'middle', subjectId: 'science', difficulty: 'Easy',
      question: 'What colour does blue litmus paper turn when dipped into an acidic solution like lemon juice?',
      options: ['Green', 'Red', 'Yellow', 'Remains Blue'],
      correctIndex: 1,
      explanation: 'Acids turn blue litmus paper red, whereas bases turn red litmus paper blue.'
    },
    {
      id: 'mid-sci-3', band: 'middle', subjectId: 'science', difficulty: 'Medium',
      question: 'Which gas is released by green plants as a by-product during photosynthesis?',
      options: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Argon'],
      correctIndex: 2,
      explanation: 'During photosynthesis, plants take in CO₂ and water and release oxygen (O₂).'
    },
    {
      id: 'mid-sci-4', band: 'middle', subjectId: 'science', difficulty: 'Medium',
      question: 'A cyclist covers a distance of 180 metres in 15 seconds. What is their speed?',
      options: ['10 m/s', '12 m/s', '15 m/s', '18 m/s'],
      correctIndex: 1,
      explanation: 'Speed = Distance ÷ Time = 180 m ÷ 15 s = 12 m/s.'
    },
    {
      id: 'mid-sci-5', band: 'middle', subjectId: 'science', difficulty: 'Hard',
      question: 'Which of the following is an example of a CHEMICAL change?',
      options: ['Melting of ice', 'Rusting of an iron gate', 'Dissolving sugar in water', 'Tearing a sheet of paper'],
      correctIndex: 1,
      explanation: 'Rusting forms a new substance (hydrated iron oxide), making it an irreversible chemical change.'
    },
    {
      id: 'mid-sci-6', band: 'middle', subjectId: 'science', difficulty: 'Medium',
      question: 'According to the Law of Reflection, if the angle of incidence is 40°, the angle of reflection is:',
      options: ['20°', '40°', '50°', '80°'],
      correctIndex: 1,
      explanation: 'The angle of incidence is always equal to the angle of reflection (40°).'
    },

    {
      id: 'mid-eng-1', band: 'middle', subjectId: 'english', difficulty: 'Easy',
      question: 'Choose the correct passive voice: "The students planted twenty saplings."',
      options: [
        'Twenty saplings are planted by the students.',
        'Twenty saplings were planted by the students.',
        'Twenty saplings have planted the students.',
        'Twenty saplings will be planted by the students.'
      ],
      correctIndex: 1,
      explanation: '"Planted" is simple past active, which transforms to "were planted" in passive voice.'
    },
    {
      id: 'mid-eng-2', band: 'middle', subjectId: 'english', difficulty: 'Medium',
      question: 'Fill in the blank with the most suitable modal: "Students ___ wear their ID cards inside the school campus."',
      options: ['might', 'must', 'could', 'dare'],
      correctIndex: 1,
      explanation: '"Must" expresses a clear rule or obligation.'
    },
    {
      id: 'mid-eng-3', band: 'middle', subjectId: 'english', difficulty: 'Medium',
      question: 'What does the idiom "a piece of cake" mean?',
      options: ['Something delicious to bake', 'Something very easy to accomplish', 'A tiny portion of work', 'An unexpected surprise'],
      correctIndex: 1,
      explanation: 'Idiomatically, "a piece of cake" means a task that is effortless or very easy.'
    },
    {
      id: 'mid-eng-4', band: 'middle', subjectId: 'english', difficulty: 'Hard',
      question: 'Convert to indirect speech: Rohan said, "I am revising Science now."',
      options: [
        'Rohan said that he is revising Science now.',
        'Rohan said that he was revising Science then.',
        'Rohan asked if he was revising Science then.',
        'Rohan told that I was revising Science now.'
      ],
      correctIndex: 1,
      explanation: 'Present continuous ("am revising") shifts to past continuous ("was revising"), and "now" shifts to "then".'
    },
    {
      id: 'mid-eng-5', band: 'middle', subjectId: 'english', difficulty: 'Easy',
      question: 'Choose the correct preposition: "Kavya has been learning classical music ___ five years."',
      options: ['since', 'for', 'from', 'by'],
      correctIndex: 1,
      explanation: 'We use "for" with a duration/period of time ("five years") and "since" with a starting point.'
    },
    {
      id: 'mid-eng-6', band: 'middle', subjectId: 'english', difficulty: 'Medium',
      question: 'Identify the correctly spelled word:',
      options: ['Accomodation', 'Accommodation', 'Acommodation', 'Acomodation'],
      correctIndex: 1,
      explanation: '"Accommodation" contains double "c" and double "m".'
    },

    {
      id: 'mid-soc-1', band: 'middle', subjectId: 'social-science', difficulty: 'Easy',
      question: 'Which layer of the Earth lies directly beneath the thin outer Crust?',
      options: ['Inner Core', 'Mantle', 'Troposphere', 'Lithosphere'],
      correctIndex: 1,
      explanation: 'Earth has three main concentric layers: Crust (outermost), Mantle (middle), and Core (innermost).'
    },
    {
      id: 'mid-soc-2', band: 'middle', subjectId: 'social-science', difficulty: 'Easy',
      question: 'Solar energy and wind energy are classified as:',
      options: ['Non-renewable resources', 'Renewable resources', 'Fossil fuels', 'Metallic minerals'],
      correctIndex: 1,
      explanation: 'Solar and wind energy are naturally replenished and inexhaustible renewable resources.'
    },
    {
      id: 'mid-soc-3', band: 'middle', subjectId: 'social-science', difficulty: 'Medium',
      question: 'Who chaired the Drafting Committee of the Indian Constitution?',
      options: ['Mahatma Gandhi', 'Dr. B. R. Ambedkar', 'Dr. S. Radhakrishnan', 'Gopal Krishna Gokhale'],
      correctIndex: 1,
      explanation: 'Dr. B. R. Ambedkar served as Chairman of the Constitution Drafting Committee.'
    },
    {
      id: 'mid-soc-4', band: 'middle', subjectId: 'social-science', difficulty: 'Medium',
      question: 'The Great Bath is a famous archaeological structure discovered at which Indus Valley site?',
      options: ['Lothal', 'Mohenjo-daro', 'Kalibangan', 'Dholavira'],
      correctIndex: 1,
      explanation: 'The Great Bath is a brick-lined water tank excavated at Mohenjo-daro.'
    },
    {
      id: 'mid-soc-5', band: 'middle', subjectId: 'social-science', difficulty: 'Hard',
      question: 'Which layer of Earth\'s atmosphere contains the ozone layer that absorbs harmful UV rays?',
      options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Exosphere'],
      correctIndex: 1,
      explanation: 'The ozone shield is concentrated in the Stratosphere.'
    },
    {
      id: 'mid-soc-6', band: 'middle', subjectId: 'social-science', difficulty: 'Medium',
      question: 'Who founded the Arya Samaj in 1875 to promote education and social reform?',
      options: ['Raja Ram Mohan Roy', 'Swami Dayanand Saraswati', 'Swami Vivekananda', 'Ishwar Chandra Vidyasagar'],
      correctIndex: 1,
      explanation: 'Maharshi Dayanand Saraswati founded the Arya Samaj in 1875, inspiring DAV educational institutions.'
    },

    {
      id: 'mid-hin-1', band: 'middle', subjectId: 'hindi', difficulty: 'Easy',
      question: '"विद्या + आलय" की सही संधि क्या होगी?',
      options: ['विद्याआलय', 'विद्यालय', 'विद्यलय', 'विद्यालया'],
      correctIndex: 1,
      explanation: 'दीर्घ स्वर संधि के नियम से "आ + आ = आ" होकर "विद्यालय" बनता है।'
    },
    {
      id: 'mid-hin-2', band: 'middle', subjectId: 'hindi', difficulty: 'Medium',
      question: '"आँखों का तारा होना" मुहावरे का सही अर्थ क्या है?',
      options: ['आकाश में तारे गिनना', 'बहुत प्यारा होना', 'नींद आना', 'दूर चला जाना'],
      correctIndex: 1,
      explanation: '"आँखों का तारा होना" का अर्थ "अत्यंत प्रिय या बहुत प्यारा होना" है।'
    },
    {
      id: 'mid-hin-3', band: 'middle', subjectId: 'hindi', difficulty: 'Medium',
      question: '"उपकार" शब्द में कौन-सा उपसर्ग प्रयुक्त हुआ है?',
      options: ['कार', 'उप', 'उ', 'पकार'],
      correctIndex: 1,
      explanation: '"उप" उपसर्ग तथा "कार" मूल शब्द के मेल से "उपकार" बना है।'
    },
    {
      id: 'mid-hin-4', band: 'middle', subjectId: 'hindi', difficulty: 'Hard',
      question: '"राम ने कलम से पत्र लिखा।" — यहाँ "कलम से" में कौन-सा कारक है?',
      options: ['कर्ता कारक', 'करण कारक', 'अपादान कारक', 'संबंध कारक'],
      correctIndex: 1,
      explanation: 'जिस साधन से क्रिया संपन्न हो ("कलम से"), वहाँ करण कारक होता है।'
    },
    {
      id: 'mid-hin-5', band: 'middle', subjectId: 'hindi', difficulty: 'Easy',
      question: '"दयालु" शब्द में मूल शब्द "दया" के साथ कौन-सा प्रत्यय जुड़ा है?',
      options: ['आलु', 'लु', 'यालु', 'उ'],
      correctIndex: 0,
      explanation: '"दया + आलु = दयालु" — इसमें "आलु" प्रत्यय जुड़ा है।'
    },
    {
      id: 'mid-hin-6', band: 'middle', subjectId: 'hindi', difficulty: 'Medium',
      question: 'जो काम आने वाले समय में होगा, उसे व्याकरण में कौन-सा काल कहते हैं?',
      options: ['भूतकाल', 'वर्तमान काल', 'भविष्यत् काल', 'अपूर्ण भूतकाल'],
      correctIndex: 2,
      explanation: 'आने वाले समय में होने वाली क्रिया "भविष्यत् काल" कहलाती है।'
    },

    {
      id: 'mid-san-1', band: 'middle', subjectId: 'sanskrit', difficulty: 'Easy',
      question: 'संस्कृत में "सत्यमेव जयते" (Satyameva Jayate) सूक्ति का क्या अर्थ है?',
      options: ['बल की विजय होती है', 'सत्य की ही विजय होती है', 'धन सदा रहता है', 'समय तेज चलता है'],
      correctIndex: 1,
      explanation: '"सत्यम् + एव जयते" अर्थात् सत्य की ही सदैव विजय होती है।'
    },
    {
      id: 'mid-san-2', band: 'middle', subjectId: 'sanskrit', difficulty: 'Easy',
      question: '"पठति" (Pathati) क्रियापद में कौन-सा लकार और वचन है?',
      options: ['लट् लकार, एकवचन', 'लृट् लकार, बहुवचन', 'लङ् लकार, द्विवचन', 'लोट् लकार, बहुवचन'],
      correctIndex: 0,
      explanation: '"पठति" पठ् धातु के लट् लकार (वर्तमान काल), प्रथम पुरुष, एकवचन का रूप है।'
    },
    {
      id: 'mid-san-3', band: 'middle', subjectId: 'sanskrit', difficulty: 'Medium',
      question: 'संस्कृत अव्यय पद "अत्र" (Atra) और "तत्र" (Tatra) का अर्थ क्रमशः क्या है?',
      options: ['कब और क्यों', 'यहाँ और वहाँ', 'आज और कल', 'ऊपर और नीचे'],
      correctIndex: 1,
      explanation: '"अत्र" का अर्थ "यहाँ" (here) और "तत्र" का अर्थ "वहाँ" (there) होता है।'
    },
    {
      id: 'mid-san-4', band: 'middle', subjectId: 'sanskrit', difficulty: 'Medium',
      question: 'संस्कृत संख्या में "दश" (Dasha) और "विंशतिः" (Vimshatih) किन संख्याओं को दर्शाते हैं?',
      options: ['2 और 20', '10 और 20', '10 और 12', '5 और 25'],
      correctIndex: 1,
      explanation: '"दश" = 10 तथा "विंशतिः" = 20।'
    },
    {
      id: 'mid-san-5', band: 'middle', subjectId: 'sanskrit', difficulty: 'Hard',
      question: '"बालकौ पठतः" वाक्य में "बालकौ" किस वचन में है?',
      options: ['एकवचनम्', 'द्विवचनम्', 'बहुवचनम्', 'सम्बोधनम्'],
      correctIndex: 1,
      explanation: 'संस्कृत में दो व्यक्तियों/वस्तुओं के लिए द्विवचन ("बालकौ पठतः" = दो बालक पढ़ते हैं) का प्रयोग होता है।'
    },
    {
      id: 'mid-san-6', band: 'middle', subjectId: 'sanskrit', difficulty: 'Easy',
      question: '"विद्या ददाति विनयम्" का अर्थ क्या है?',
      options: ['विद्या विनम्रता प्रदान करती है', 'विद्या कठिन होती है', 'विनम्रता से खेल होता है', 'पुस्तक बड़ी होती है'],
      correctIndex: 0,
      explanation: 'सच्ची विद्या मनुष्य को विनय (विनम्रता) प्रदान करती है।'
    },

    {
      id: 'mid-cs-1', band: 'middle', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'In HTML5, which tag is used to create the largest main heading on a web page?',
      options: ['<heading>', '<h6>', '<h1>', '<head>'],
      correctIndex: 2,
      explanation: '<h1> defines the top-level, largest heading, while <h6> defines the smallest.'
    },
    {
      id: 'mid-cs-2', band: 'middle', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'In a flowchart, which geometric shape represents a Decision (Yes/No condition)?',
      options: ['Oval', 'Rectangle', 'Diamond', 'Parallelogram'],
      correctIndex: 2,
      explanation: 'A Diamond symbol represents branching/decision conditions in standard flowcharts.'
    },
    {
      id: 'mid-cs-3', band: 'middle', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'What will the Python expression `print(2 ** 4)` output?',
      options: ['6', '8', '16', '24'],
      correctIndex: 2,
      explanation: 'In Python, `**` is the exponentiation operator, so 2⁴ = 16.'
    },
    {
      id: 'mid-cs-4', band: 'middle', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'What does LAN stand for in computer networking?',
      options: ['Large Access Node', 'Local Area Network', 'Logical Array Network', 'Linked Application Net'],
      correctIndex: 1,
      explanation: 'LAN stands for Local Area Network, connecting devices in a school lab, home, or office.'
    },
    {
      id: 'mid-cs-5', band: 'middle', subjectId: 'computer-science', difficulty: 'Hard',
      question: 'Which password below is the strongest and safest against guessing attacks?',
      options: ['12345678', 'student2026', 'M9#kL2!vQ8@p', 'password'],
      correctIndex: 2,
      explanation: 'Combining uppercase, lowercase, digits, and symbols of 12+ characters creates high entropy.'
    },
    {
      id: 'mid-cs-6', band: 'middle', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'In HTML, which attribute inside an `<a>` tag specifies the destination URL of a link?',
      options: ['src', 'href', 'alt', 'link'],
      correctIndex: 1,
      explanation: '`<a href="https://example.com">` uses the `href` (hypertext reference) attribute.'
    },

    {
      id: 'mid-gk-1', band: 'middle', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Which Indian space mission made India the first country to land near the Moon\'s South Pole?',
      options: ['Mangalyaan', 'Chandrayaan-3', 'Astrosat', 'Aryabhata'],
      correctIndex: 1,
      explanation: 'ISRO\'s Chandrayaan-3 Vikram lander touched down near the lunar south pole in August 2023.'
    },
    {
      id: 'mid-gk-2', band: 'middle', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'Which Indian physicist won the Nobel Prize for discovering the scattering of light ("Raman Effect")?',
      options: ['Homi J. Bhabha', 'Sir C. V. Raman', 'Vikram Sarabhai', 'Satyendra Nath Bose'],
      correctIndex: 1,
      explanation: 'Sir C. V. Raman discovered the Raman Effect on 28 February (celebrated as National Science Day).'
    },
    {
      id: 'mid-gk-3', band: 'middle', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'Kaziranga National Park in Assam is world-famous for conserving which animal?',
      options: ['Snow Leopard', 'One-horned Rhinoceros', 'Asiatic Lion', 'Nilgiri Tahr'],
      correctIndex: 1,
      explanation: 'Kaziranga hosts the world\'s largest population of the Indian One-horned Rhinoceros.'
    },
    {
      id: 'mid-gk-4', band: 'middle', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Which longest river in the world flows northward through northeastern Africa?',
      options: ['Thames', 'Nile', 'Danube', 'Volga'],
      correctIndex: 1,
      explanation: 'The Nile River in Africa is traditionally recognized as the longest river on Earth.'
    },
    {
      id: 'mid-gk-5', band: 'middle', subjectId: 'general-knowledge', difficulty: 'Hard',
      question: 'ISRO\'s Aditya-L1 spacecraft was launched primarily to study which celestial body?',
      options: ['Jupiter', 'The Sun', 'Venus', 'Halley\'s Comet'],
      correctIndex: 1,
      explanation: 'Aditya-L1 ("Aditya" means Sun in Sanskrit) observes solar corona and solar winds from Lagrange point L1.'
    },
    {
      id: 'mid-gk-6', band: 'middle', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'How many Sustainable Development Goals (SDGs) were adopted by the United Nations?',
      options: ['10', '15', '17', '24'],
      correctIndex: 2,
      explanation: 'The UN 2030 Agenda outlines 17 global Sustainable Development Goals.'
    },

    /* SECONDARY WING (Classes 9 - 10) */
    {
      id: 'sec-math-1', band: 'secondary', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'What is the sum of the zeroes of the quadratic polynomial p(x) = x² - 7x + 10?',
      options: ['-7', '7', '10', '-10'],
      correctIndex: 1,
      explanation: 'For ax² + bx + c, sum of zeroes α + β = -b/a = -(-7)/1 = 7 (zeroes are 2 and 5).'
    },
    {
      id: 'sec-math-2', band: 'secondary', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'Find the distance between the points A(0, 0) and B(5, 12) on the Cartesian plane:',
      options: ['11 units', '13 units', '15 units', '17 units'],
      correctIndex: 1,
      explanation: 'Distance = √(5² + 12²) = √(25 + 144) = √169 = 13 units.'
    },
    {
      id: 'sec-math-3', band: 'secondary', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'For any acute angle θ, what is the value of sin²θ + cos²θ?',
      options: ['0', '1', '2', 'tan θ'],
      correctIndex: 1,
      explanation: 'By the fundamental Pythagorean trigonometric identity, sin²θ + cos²θ = 1.'
    },
    {
      id: 'sec-math-4', band: 'secondary', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'What is the 10th term of the Arithmetic Progression (AP): 4, 9, 14, 19, ...?',
      options: ['45', '49', '54', '59'],
      correctIndex: 1,
      explanation: 'a = 4, d = 5. Using aₙ = a + (n - 1)d: a₁₀ = 4 + 9 × 5 = 49.'
    },
    {
      id: 'sec-math-5', band: 'secondary', subjectId: 'mathematics', difficulty: 'Hard',
      question: 'For what value of discriminant D = b² - 4ac does a quadratic equation have two equal real roots?',
      options: ['D > 0', 'D = 0', 'D < 0', 'D = 1'],
      correctIndex: 1,
      explanation: 'When the discriminant b² - 4ac equals 0, both real roots are coincident (equal).'
    },
    {
      id: 'sec-math-6', band: 'secondary', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'A fair six-sided die is rolled once. What is the probability of getting a prime number?',
      options: ['1/6', '1/3', '1/2', '2/3'],
      correctIndex: 2,
      explanation: 'Prime numbers on a die are {2, 3, 5} — 3 favourable outcomes out of 6, so 3/6 = 1/2.'
    },

    {
      id: 'sec-sci-1', band: 'secondary', subjectId: 'science', difficulty: 'Easy',
      question: 'A neutral aqueous solution (such as pure water at 25°C) has a pH value of:',
      options: ['0', '5', '7', '14'],
      correctIndex: 2,
      explanation: 'On the pH scale (0–14), 7 is neutral, < 7 is acidic, and > 7 is basic/alkaline.'
    },
    {
      id: 'sec-sci-2', band: 'secondary', subjectId: 'science', difficulty: 'Medium',
      question: 'According to Ohm\'s Law, if a potential difference of 12 V is applied across a 4 Ω resistor, the current I is:',
      options: ['0.33 A', '3 A', '16 A', '48 A'],
      correctIndex: 1,
      explanation: 'By V = I × R, current I = V / R = 12 V / 4 Ω = 3 A.'
    },
    {
      id: 'sec-sci-3', band: 'secondary', subjectId: 'science', difficulty: 'Medium',
      question: 'Why does carbon form millions of stable organic compounds (catenation & tetravalency)?',
      options: [
        'It readily loses 4 electrons to become C⁴⁺ gas',
        'It has valency 4 and forms strong covalent bonds with itself and other elements',
        'It is the heaviest metallic element in Group 14',
        'It reacts only with noble gases'
      ],
      correctIndex: 1,
      explanation: 'Carbon\'s small atomic size, tetravalency (4 valence electrons), and strong C–C covalent catenation create vast molecular diversity.'
    },
    {
      id: 'sec-sci-4', band: 'secondary', subjectId: 'science', difficulty: 'Medium',
      question: 'In human kidneys, what is the microscopic structural and functional filtration unit called?',
      options: ['Neuron', 'Nephron', 'Alveolus', 'Villus'],
      correctIndex: 1,
      explanation: 'Each kidney contains about a million nephrons that filter blood to form urine.'
    },
    {
      id: 'sec-sci-5', band: 'secondary', subjectId: 'science', difficulty: 'Hard',
      question: 'If the speed of a moving object is doubled while its mass stays constant, its kinetic energy becomes:',
      options: ['Half', 'Double (2×)', 'Four times (4×)', 'Eight times (8×)'],
      correctIndex: 2,
      explanation: 'Since KE = ½mv², doubling velocity v makes (2v)² = 4v², quadrupling kinetic energy.'
    },
    {
      id: 'sec-sci-6', band: 'secondary', subjectId: 'science', difficulty: 'Easy',
      question: 'Which mirror is commonly used as a rear-view wing mirror in vehicles because it gives an erect, wider field of view?',
      options: ['Concave mirror', 'Convex mirror', 'Plane mirror only', 'Opaque prism'],
      correctIndex: 1,
      explanation: 'Convex mirrors diverge light to form diminished, erect images covering a wide traffic field.'
    },

    {
      id: 'sec-soc-1', band: 'secondary', subjectId: 'social-science', difficulty: 'Easy',
      question: 'Which soil type, also known as Regur soil, is ideal for growing cotton in the Deccan Trap region?',
      options: ['Arid soil', 'Black soil', 'Laterite soil', 'Forest soil'],
      correctIndex: 1,
      explanation: 'Black (Regur) soil retains moisture effectively and is famous as black cotton soil.'
    },
    {
      id: 'sec-soc-2', band: 'secondary', subjectId: 'social-science', difficulty: 'Medium',
      question: 'In economics, banking, education, transport, and software services belong to which sector?',
      options: ['Primary Sector', 'Secondary Sector', 'Tertiary (Service) Sector', 'Extractive Sector'],
      correctIndex: 2,
      explanation: 'The Tertiary sector provides services that support primary and secondary production and consumers.'
    },
    {
      id: 'sec-soc-3', band: 'secondary', subjectId: 'social-science', difficulty: 'Medium',
      question: 'What is the system of governance in which constitutional power is divided between a central authority and state governments?',
      options: ['Unitary Monarchy', 'Federalism', 'Autocracy', 'Oligarchy'],
      correctIndex: 1,
      explanation: 'Federalism shares legislative and executive responsibilities across two or more tiers of government.'
    },
    {
      id: 'sec-soc-4', band: 'secondary', subjectId: 'social-science', difficulty: 'Hard',
      question: 'Mahatma Gandhi launched the historic Dandi Salt March in which year?',
      options: ['1919', '1920', '1930', '1942'],
      correctIndex: 2,
      explanation: 'In March 1930, Gandhi walked from Sabarmati Ashram to Dandi, inaugurating the Civil Disobedience Movement.'
    },
    {
      id: 'sec-soc-5', band: 'secondary', subjectId: 'social-science', difficulty: 'Easy',
      question: 'Which institution issues currency notes on behalf of the Central Government in India?',
      options: ['NABARD', 'Reserve Bank of India (RBI)', 'SEBI', 'NITI Aayog'],
      correctIndex: 1,
      explanation: 'The Reserve Bank of India (RBI) is India\'s central bank and currency-issuing authority.'
    },

    {
      id: 'sec-eng-1', band: 'secondary', subjectId: 'english', difficulty: 'Easy',
      question: 'Subject-Verb Concord: "Neither the captain nor the players ___ exhausted after the match."',
      options: ['was', 'were', 'is', 'has'],
      correctIndex: 1,
      explanation: 'With "neither...nor", the verb agrees with the nearer subject ("players" — plural -> "were").'
    },
    {
      id: 'sec-eng-2', band: 'secondary', subjectId: 'english', difficulty: 'Medium',
      question: 'Identify the poetic device in: "The wind whispered secrets through the silver pines."',
      options: ['Simile', 'Personification', 'Oxymoron', 'Pun'],
      correctIndex: 1,
      explanation: 'Giving the human action "whispered secrets" to the wind is Personification.'
    },
    {
      id: 'sec-eng-3', band: 'secondary', subjectId: 'english', difficulty: 'Medium',
      question: 'Choose the correct determiner: "There is ___ water left in the flask, just enough for one sip."',
      options: ['a few', 'a little', 'many', 'several'],
      correctIndex: 1,
      explanation: '"A little" is used positively for small quantities of uncountable nouns like water.'
    },
    {
      id: 'sec-eng-4', band: 'secondary', subjectId: 'english', difficulty: 'Hard',
      question: 'Report the question: Tia asked Arjun, "Have you completed the Physics project?"',
      options: [
        'Tia asked Arjun whether he had completed the Physics project.',
        'Tia asked Arjun that had he completed the Physics project.',
        'Tia told Arjun if he has completed the Physics project.',
        'Tia asked Arjun whether you completed the Physics project.'
      ],
      correctIndex: 0,
      explanation: 'Yes/No questions use "whether/if", shift present perfect ("have completed") to past perfect ("had completed"), and use statement word order.'
    },
    {
      id: 'sec-eng-5', band: 'secondary', subjectId: 'english', difficulty: 'Easy',
      question: 'Which word is closest in meaning to "Resilient"?',
      options: ['Fragile', 'Able to recover quickly from difficulties', 'Hesitant', 'Temporary'],
      correctIndex: 1,
      explanation: 'Resilient describes strength and quick recovery from challenges.'
    },

    {
      id: 'sec-hin-1', band: 'secondary', subjectId: 'hindi', difficulty: 'Easy',
      question: '"नीलकमल" (नीला है जो कमल) में कौन-सा समास है?',
      options: ['द्वंद्व समास', 'कर्मधारय समास', 'द्विगु समास', 'अव्ययीभाव समास'],
      correctIndex: 1,
      explanation: 'जहाँ पूर्वपद विशेषण ("नील") और उत्तरपद विशेष्य ("कमल") हो, वहाँ कर्मधारय समास होता है।'
    },
    {
      id: 'sec-hin-2', band: 'secondary', subjectId: 'hindi', difficulty: 'Medium',
      question: '"पीपर पात सरिस मन डोला" पंक्ति में कौन-सा अलंकार है?',
      options: ['रूपक अलंकार', 'उपमा अलंकार', 'उत्प्रेक्षा अलंकार', 'श्लेष अलंकार'],
      correctIndex: 1,
      explanation: '"सरिस" वाचक शब्द द्वारा मन की तुलना पीपल के पत्ते से की गई है, अतः उपमा अलंकार है।'
    },
    {
      id: 'sec-hin-3', band: 'secondary', subjectId: 'hindi', difficulty: 'Medium',
      question: '"चौराहा" (चार राहों का समूह) किस समास का उदाहरण है?',
      options: ['द्विगु समास', 'तत्पुरुष समास', 'द्वंद्व समास', 'बहुव्रीहि समास'],
      correctIndex: 0,
      explanation: 'पूर्वपद संख्यावाची ("चौ" = चार) होने और समूह का बोध कराने से द्विगु समास है।'
    },
    {
      id: 'sec-hin-4', band: 'secondary', subjectId: 'hindi', difficulty: 'Hard',
      question: '"जब सूर्योदय हुआ, तब पक्षी चहचहाने लगे।" — रचना के आधार पर यह किस प्रकार का वाक्य है?',
      options: ['सरल वाक्य', 'संयुक्त वाक्य', 'मिश्र वाक्य', 'आज्ञावाचक वाक्य'],
      correctIndex: 2,
      explanation: '"जब...तब" से जुड़ा आश्रित उपवाक्य होने के कारण यह मिश्र वाक्य है।'
    },
    {
      id: 'sec-hin-5', band: 'secondary', subjectId: 'hindi', difficulty: 'Easy',
      question: '"माता-पिता" समस्तपद का समास-विग्रह करने पर कौन-सा समास होगा?',
      options: ['द्वंद्व समास', 'द्विगु समास', 'अव्ययीभाव समास', 'कर्मधारय समास'],
      correctIndex: 0,
      explanation: '"माता और पिता" — दोनों पद प्रधान होने से द्वंद्व समास है।'
    },

    {
      id: 'sec-san-1', band: 'secondary', subjectId: 'sanskrit', difficulty: 'Easy',
      question: '"जगत् + ईशः" का सही संधि-पद क्या है?',
      options: ['जगतीशः', 'जगदीशः', 'जगईशः', 'जगतेशः'],
      correctIndex: 1,
      explanation: 'जश्त्व व्यंजन संधि के नियम से "त्" का तृतीय वर्ण "द्" होकर "जगदीशः" बनता है।'
    },
    {
      id: 'sec-san-2', band: 'secondary', subjectId: 'sanskrit', difficulty: 'Medium',
      question: '"पठितुम्" (पढ़ने के लिए) पद में पठ् धातु के साथ कौन-सा प्रत्यय जुड़ा है?',
      options: ['क्त्वा', 'तुमुन्', 'ल्यप्', 'क्तवतु'],
      correctIndex: 1,
      explanation: '"के लिए" अर्थ में धातु के साथ "तुमुन्" प्रत्यय जुड़कर "पठितुम्" रूप बनता है।'
    },
    {
      id: 'sec-san-3', band: 'secondary', subjectId: 'sanskrit', difficulty: 'Medium',
      question: '"नमः + ते" की विसर्ग संधि से कौन-सा शुद्ध रूप बनता है?',
      options: ['नमःते', 'नमस्ते', 'नमोते', 'नमश्ते'],
      correctIndex: 1,
      explanation: 'विसर्ग का "स्" होकर "नमस्ते" बनता है।'
    },
    {
      id: 'sec-san-4', band: 'secondary', subjectId: 'sanskrit', difficulty: 'Hard',
      question: '"बालकः ग्रन्थं पठति" का कर्मवाच्य (Passive) रूप क्या होगा?',
      options: ['बालकेन ग्रन्थः पठ्यते', 'बालकाय ग्रन्थं पठति', 'बालकस्य ग्रन्थः पठति', 'बालकात् ग्रन्थः पठ्यन्ते'],
      correctIndex: 0,
      explanation: 'कर्मवाच्य में कर्ता तृतीया ("बालकेन"), कर्म प्रथमा ("ग्रन्थः") तथा क्रिया आत्मनेपद ("पठ्यते") होती है।'
    },
    {
      id: 'sec-san-5', band: 'secondary', subjectId: 'sanskrit', difficulty: 'Easy',
      question: '"गत्वा" (जाकर) पद में गम् धातु के साथ कौन-सा प्रत्यय प्रयुक्त है?',
      options: ['क्त्वा', 'टाप्', 'शतृ', 'शानच्'],
      correctIndex: 0,
      explanation: 'पूर्वकालिक क्रिया ("जाकर") दर्शाने हेतु गम् + क्त्वा = गत्वा बनता है।'
    },

    {
      id: 'sec-cs-1', band: 'secondary', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'What does the "S" in HTTPS signify for web communication?',
      options: ['Speed', 'Secure (encrypted via TLS/SSL)', 'Server-only', 'Static'],
      correctIndex: 1,
      explanation: 'HTTPS stands for HyperText Transfer Protocol Secure, encrypting browser-server traffic.'
    },
    {
      id: 'sec-cs-2', band: 'secondary', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'In Python, what is the output of `[x * 2 for x in [1, 3, 5]]`?',
      options: ['[1, 3, 5, 1, 3, 5]', '[2, 6, 10]', '[3, 5, 7]', '16'],
      correctIndex: 1,
      explanation: 'The list comprehension multiplies each item (1, 3, 5) by 2, returning `[2, 6, 10]`.'
    },
    {
      id: 'sec-cs-3', band: 'secondary', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'In a relational database table, a column that uniquely identifies every row without NULL values is called:',
      options: ['Foreign Key', 'Primary Key', 'Alternate Text', 'Index View'],
      correctIndex: 1,
      explanation: 'A Primary Key enforces entity integrity: every record is unique and non-null.'
    },
    {
      id: 'sec-cs-4', band: 'secondary', subjectId: 'computer-science', difficulty: 'Hard',
      question: 'How many times will the loop execute in Python: `for i in range(2, 10, 3):`?',
      options: ['2 times', '3 times', '4 times', '8 times'],
      correctIndex: 1,
      explanation: '`range(2, 10, 3)` generates values 2, 5, and 8 — running 3 times before stopping at 10.'
    },
    {
      id: 'sec-cs-5', band: 'secondary', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'Which SQL command retrieves rows from a database table?',
      options: ['EXTRACT', 'SELECT', 'UPDATE', 'CREATE'],
      correctIndex: 1,
      explanation: 'The `SELECT` statement queries and fetches data from one or more tables.'
    },

    {
      id: 'sec-gk-1', band: 'secondary', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Which international agreement adopted in 2015 focuses on limiting global warming below 2°C?',
      options: ['Geneva Convention', 'Paris Climate Agreement', 'Bretton Woods Accord', 'Antarctic Treaty'],
      correctIndex: 1,
      explanation: 'The Paris Agreement (COP21, 2015) unites nations to curb greenhouse emissions and limit global temperature rise.'
    },
    {
      id: 'sec-gk-2', band: 'secondary', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'What is the fundamental unit of quantum information in quantum computing?',
      options: ['Byte', 'Qubit (Quantum Bit)', 'Nibble', 'Transistor Gate'],
      correctIndex: 1,
      explanation: 'A Qubit can exist in a quantum superposition of |0⟩ and |1⟩ states.'
    },
    {
      id: 'sec-gk-3', band: 'secondary', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'Which constitutional body conducts elections to the Lok Sabha and State Legislative Assemblies in India?',
      options: ['Finance Commission', 'Election Commission of India', 'UPSC', 'Comptroller and Auditor General'],
      correctIndex: 1,
      explanation: 'Under Article 324, the Election Commission of India administers free and fair elections.'
    },
    {
      id: 'sec-gk-4', band: 'secondary', subjectId: 'general-knowledge', difficulty: 'Hard',
      question: 'The International Solar Alliance (ISA), co-founded by India, has its headquarters in which city?',
      options: ['Bengaluru', 'Gurugram', 'Gandhinagar', 'Hyderabad'],
      correctIndex: 1,
      explanation: 'The International Solar Alliance is headquartered in Gurugram, Haryana.'
    },
    {
      id: 'sec-gk-5', band: 'secondary', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Silicon and Germanium are classic examples of which class of electronic materials?',
      options: ['Superconductors at room temp', 'Semiconductors', 'Insulators', 'Noble metals'],
      correctIndex: 1,
      explanation: 'Silicon and Germanium are intrinsic semiconductors essential to microchips and solar cells.'
    },

    /* SENIOR SECONDARY WING (Classes 11 - 12) */
    {
      id: 'sen-math-1', band: 'senior', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'What is the derivative d/dx (sin x + x³) with respect to x?',
      options: ['cos x + 3x²', '-cos x + 3x²', 'cos x + x²', 'sin x + 3x'],
      correctIndex: 0,
      explanation: 'd/dx(sin x) = cos x and d/dx(x³) = 3x², giving cos x + 3x².'
    },
    {
      id: 'sen-math-2', band: 'senior', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'If A is a 3 × 3 matrix with determinant |A| = 5, what is the value of |2A|?',
      options: ['10', '20', '40', '125'],
      correctIndex: 2,
      explanation: 'For an n × n matrix, |kA| = kⁿ|A|. Here n = 3 and k = 2, so 2³ × 5 = 8 × 5 = 40.'
    },
    {
      id: 'sen-math-3', band: 'senior', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'Evaluate the definite integral ∫₀¹ (3x²) dx:',
      options: ['0', '1', '3', '1/3'],
      correctIndex: 1,
      explanation: 'Antiderivative of 3x² is x³. Evaluating from 0 to 1 gives 1³ - 0³ = 1.'
    },
    {
      id: 'sen-math-4', band: 'senior', subjectId: 'mathematics', difficulty: 'Hard',
      question: 'If events A and B are independent with P(A) = 0.4 and P(B) = 0.5, what is P(A ∪ B)?',
      options: ['0.7', '0.9', '0.2', '0.5'],
      correctIndex: 0,
      explanation: 'For independent events, P(A ∩ B) = 0.4 × 0.5 = 0.2. Thus P(A ∪ B) = 0.4 + 0.5 - 0.2 = 0.7.'
    },
    {
      id: 'sen-math-5', band: 'senior', subjectId: 'mathematics', difficulty: 'Medium',
      question: 'Two non-zero vectors u and v are perpendicular (orthogonal) if and only if:',
      options: ['u × v = 0', 'u · v = 0', '|u| = |v|', 'u + v = 0'],
      correctIndex: 1,
      explanation: 'Since u · v = |u||v|cos θ and cos 90° = 0, perpendicular vectors have zero dot product.'
    },
    {
      id: 'sen-math-6', band: 'senior', subjectId: 'mathematics', difficulty: 'Easy',
      question: 'What is the value of lim (x → 0) (sin x) / x (where x is in radians)?',
      options: ['0', '1', '∞', '-1'],
      correctIndex: 1,
      explanation: 'The standard trigonometric limit lim(x→0) (sin x)/x equals 1.'
    },

    {
      id: 'sen-sci-1', band: 'senior', subjectId: 'science', difficulty: 'Easy',
      question: 'According to Gauss\'s Law in electrostatics, total electric flux Φ through a closed surface enclosing charge q is:',
      options: ['q · ε₀', 'q / ε₀', 'q / (4πε₀)', 'Zero always'],
      correctIndex: 1,
      explanation: 'Gauss\'s Law states Φ = ∮ E · dA = q_enclosed / ε₀.'
    },
    {
      id: 'sen-sci-2', band: 'senior', subjectId: 'science', difficulty: 'Medium',
      question: 'In chemical thermodynamics, a reaction is spontaneous at constant temperature and pressure when Gibbs free energy change (ΔG) is:',
      options: ['ΔG > 0', 'ΔG < 0', 'ΔG = 0', 'ΔH > 0 and ΔS < 0'],
      correctIndex: 1,
      explanation: 'A negative change in Gibbs free energy (ΔG < 0) indicates thermodynamic spontaneity.'
    },
    {
      id: 'sen-sci-3', band: 'senior', subjectId: 'science', difficulty: 'Medium',
      question: 'During Polymerase Chain Reaction (PCR), which heat-stable enzyme synthesizes new DNA strands?',
      options: ['RNA Ligase', 'Taq Polymerase', 'Pepsin', 'Restriction EcoRI'],
      correctIndex: 1,
      explanation: 'Thermostable Taq DNA polymerase (from Thermus aquaticus) withstands high denaturation temperatures in PCR.'
    },
    {
      id: 'sen-sci-4', band: 'senior', subjectId: 'science', difficulty: 'Hard',
      question: 'When two capacitors of 6 µF and 3 µF are connected in SERIES, what is their equivalent capacitance?',
      options: ['9 µF', '2 µF', '4.5 µF', '18 µF'],
      correctIndex: 1,
      explanation: '1/C_eq = 1/6 + 1/3 = 3/6 = 1/2, therefore C_eq = 2 µF.'
    },
    {
      id: 'sen-sci-5', band: 'senior', subjectId: 'science', difficulty: 'Medium',
      question: 'In DNA double helix (Chargaff\'s rule), Adenine (A) pairs with Thymine (T) via how many hydrogen bonds?',
      options: ['1', '2', '3', '4'],
      correctIndex: 1,
      explanation: 'Adenine forms 2 hydrogen bonds with Thymine (A=T), whereas Guanine forms 3 with Cytosine (G≡C).'
    },
    {
      id: 'sen-sci-6', band: 'senior', subjectId: 'science', difficulty: 'Easy',
      question: 'Which phenomenon confirms the transverse wave nature of light?',
      options: ['Rectilinear propagation', 'Polarization', 'Simple reflection', 'Speed in vacuum'],
      correctIndex: 1,
      explanation: 'Only transverse waves can undergo polarization; longitudinal waves like sound cannot.'
    },

    {
      id: 'sen-cs-1', band: 'senior', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'Which ordering principle does a Stack data structure follow?',
      options: ['FIFO (First In First Out)', 'LIFO (Last In First Out)', 'Random Access Priority', 'Sorted Binary Order'],
      correctIndex: 1,
      explanation: 'A Stack inserts (`push`) and removes (`pop`) elements from the top end — Last In, First Out (LIFO).'
    },
    {
      id: 'sen-cs-2', band: 'senior', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'In SQL, which clause is used to filter grouped results produced by `GROUP BY`?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
      correctIndex: 1,
      explanation: '`WHERE` filters individual rows before grouping, whereas `HAVING` filters aggregate groups.'
    },
    {
      id: 'sen-cs-3', band: 'senior', subjectId: 'computer-science', difficulty: 'Medium',
      question: 'In Python file handling, which mode opens a binary file for appending data at the end without erasing existing contents?',
      options: ['"wb"', '"rb+"', '"ab"', '"w+"'],
      correctIndex: 2,
      explanation: '"a" stands for append and "b" for binary mode, so `"ab"` appends bytes safely at EOF.'
    },
    {
      id: 'sen-cs-4', band: 'senior', subjectId: 'computer-science', difficulty: 'Hard',
      question: 'What is the time complexity of Binary Search on a sorted array of N elements?',
      options: ['O(N)', 'O(log N)', 'O(N log N)', 'O(N²)'],
      correctIndex: 1,
      explanation: 'Binary Search halves the search interval on every comparison, running in O(log₂ N) time.'
    },
    {
      id: 'sen-cs-5', band: 'senior', subjectId: 'computer-science', difficulty: 'Easy',
      question: 'In Python, what happens if a recursive function lacks a reachable base case?',
      options: ['It returns None immediately', 'It raises a RecursionError after hitting maximum recursion depth', 'It converts into a for-loop', 'It compiles faster'],
      correctIndex: 1,
      explanation: 'Without a terminating base case, stack frames grow until Python raises `RecursionError`.'
    },

    {
      id: 'sen-eng-1', band: 'senior', subjectId: 'english', difficulty: 'Easy',
      question: 'What rhetorical term describes placing two contrasting ideas side by side for emphasis (e.g., "Speech is silver, but silence is golden")?',
      options: ['Antithesis', 'Hyperbole', 'Euphemism', 'Onomatopoeia'],
      correctIndex: 0,
      explanation: 'Antithesis balances contrasting ideas in parallel grammatical structures.'
    },
    {
      id: 'sen-eng-2', band: 'senior', subjectId: 'english', difficulty: 'Medium',
      question: 'In an analytical essay, a "thesis statement" primarily serves to:',
      options: [
        'List bibliographic references alphabetically',
        'State the central controlling argument that the essay will support',
        'Apologize to the reader for alternative viewpoints',
        'Repeat the title word-for-word at the end'
      ],
      correctIndex: 1,
      explanation: 'A thesis statement articulates the clear central claim guiding the entire argument.'
    },
    {
      id: 'sen-eng-3', band: 'senior', subjectId: 'english', difficulty: 'Medium',
      question: 'Choose the word closest in meaning to "Ephemeral":',
      options: ['Permanent', 'Short-lived / fleeting', 'Monumental', 'Ambiguous'],
      correctIndex: 1,
      explanation: '"Ephemeral" describes something lasting for a very brief time, like morning dew.'
    },
    {
      id: 'sen-eng-4', band: 'senior', subjectId: 'english', difficulty: 'Hard',
      question: 'Identify the figure of speech in "deafening silence":',
      options: ['Synecdoche', 'Oxymoron', 'Allusion', 'Litotes'],
      correctIndex: 1,
      explanation: 'Pairing two directly contradictory words ("deafening" + "silence") forms an Oxymoron.'
    },
    {
      id: 'sen-eng-5', band: 'senior', subjectId: 'english', difficulty: 'Easy',
      question: 'In formal academic writing, an objective tone avoids:',
      options: ['Evidence and citations', 'Logical transitions', 'Unsupported personal bias and slang', 'Paragraph cohesion'],
      correctIndex: 2,
      explanation: 'Academic prose relies on reasoned evidence and avoids colloquial slang or unsubstantiated bias.'
    },

    {
      id: 'sen-soc-1', band: 'senior', subjectId: 'social-science', difficulty: 'Easy',
      question: 'In macroeconomics, which policy is managed by a country\'s Central Bank via interest rates and money supply?',
      options: ['Trade Tariff Policy', 'Monetary Policy', 'Municipal Zoning Policy', 'Agrarian Tenancy Policy'],
      correctIndex: 1,
      explanation: 'Central banks (like the RBI) conduct Monetary Policy, whereas government taxation/spending is Fiscal Policy.'
    },
    {
      id: 'sen-soc-2', band: 'senior', subjectId: 'social-science', difficulty: 'Medium',
      question: 'Real GDP differs from Nominal GDP because Real GDP is adjusted for:',
      options: ['Population migration', 'Inflation / price-level changes (using base-year prices)', 'Foreign tourist arrivals', 'Stock market volume'],
      correctIndex: 1,
      explanation: 'Real GDP measures output at constant base-year prices, removing the distortion of inflation.'
    },
    {
      id: 'sen-soc-3', band: 'senior', subjectId: 'social-science', difficulty: 'Medium',
      question: 'Under the Indian Constitution, the power of "Judicial Review" enables the Supreme Court and High Courts to:',
      options: [
        'Draft annual union budgets',
        'Examine the constitutionality of legislative enactments and executive orders',
        'Appoint cabinet ministers directly',
        'Conduct national population censuses'
      ],
      correctIndex: 1,
      explanation: 'Judicial Review safeguards constitutional supremacy and Fundamental Rights.'
    },
    {
      id: 'sen-soc-4', band: 'senior', subjectId: 'social-science', difficulty: 'Hard',
      question: 'What does the Lorenz Curve graphically represent in economics?',
      options: ['Short-run Phillips tradeoff', 'Income or wealth distribution inequality', 'Exchange rate volatility', 'Marginal utility of water'],
      correctIndex: 1,
      explanation: 'The Lorenz Curve plots cumulative income share against population share (used to compute the Gini coefficient).'
    },
    {
      id: 'sen-soc-5', band: 'senior', subjectId: 'social-science', difficulty: 'Easy',
      question: 'Which principal organ of the United Nations has primary responsibility for maintaining international peace and security?',
      options: ['Trusteeship Council', 'UN Security Council', 'UNESCO', 'Universal Postal Union'],
      correctIndex: 1,
      explanation: 'Under the UN Charter, the Security Council holds primary mandate over international peace and security.'
    },

    {
      id: 'sen-gk-1', band: 'senior', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Which infrared space observatory launched in Dec 2021 orbits around the Sun-Earth L2 point to peer at early galaxies?',
      options: ['Sputnik-1', 'James Webb Space Telescope (JWST)', 'Skylab', 'Voyager-1'],
      correctIndex: 1,
      explanation: 'JWST observes deep-space infrared wavelengths from the Sun-Earth Lagrange point L2.'
    },
    {
      id: 'sen-gk-2', band: 'senior', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'Which mountain chain along India\'s western coast is recognized as one of the world\'s major Biodiversity Hotspots?',
      options: ['Aravalli Range', 'Western Ghats', 'Vindhya Range', 'Satpura Hills'],
      correctIndex: 1,
      explanation: 'The Western Ghats (Sahyadri) is a UNESCO World Heritage site and global biodiversity hotspot.'
    },
    {
      id: 'sen-gk-3', band: 'senior', subjectId: 'general-knowledge', difficulty: 'Medium',
      question: 'CRISPR-Cas9 technology is celebrated in modern biology as a precision tool for:',
      options: ['X-ray crystallography', 'Genome editing', 'Radiocarbon dating', 'Cloud seeding'],
      correctIndex: 1,
      explanation: 'CRISPR-Cas9 allows targeted cutting and editing of specific DNA sequences.'
    },
    {
      id: 'sen-gk-4', band: 'senior', subjectId: 'general-knowledge', difficulty: 'Hard',
      question: 'In semiconductor lithography, what does "EUV" stand for in cutting-edge chip manufacturing?',
      options: ['Extended Ultrasonic Voltage', 'Extreme Ultraviolet', 'Electron Unified Vacuum', 'Elastic Ultra Velocity'],
      correctIndex: 1,
      explanation: 'Extreme Ultraviolet (13.5 nm wavelength) lithography enables sub-5 nm transistor fabrication.'
    },
    {
      id: 'sen-gk-5', band: 'senior', subjectId: 'general-knowledge', difficulty: 'Easy',
      question: 'Green Hydrogen is produced cleanly by splitting water (electrolysis) powered by:',
      options: ['Coal combustion', 'Renewable energy sources like solar and wind', 'Diesel generators', 'Natural gas reforming without capture'],
      correctIndex: 1,
      explanation: 'Green Hydrogen uses renewable electricity to electrolyze H₂O into H₂ and O₂ with zero carbon emissions.'
    }
  ];

  function deterministicShuffle(items, seedStr) {
    const arr = [...items];
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getQuizQuestions({ classNum, subjectId, chapterId, difficulty = 'Mixed', count = 5 }) {
    const wing = Lumina.getWingForClass(classNum);
    const customChapterPool = CUSTOM_CHAPTER_QUESTIONS[chapterId] || [];

    const bandSubjectPool = SAMPLE_QUESTION_BANK.filter(
      (q) => q.band === wing.id && q.subjectId === subjectId
    );

    const globalSubjectPool = bandSubjectPool.length > 0
      ? bandSubjectPool
      : SAMPLE_QUESTION_BANK.filter((q) => q.subjectId === subjectId);

    const combined = [...customChapterPool, ...globalSubjectPool];

    let selected = [];
    if (difficulty && difficulty !== 'Mixed') {
      const exactDiff = combined.filter((q) => q.difficulty.toLowerCase() === difficulty.toLowerCase());
      const others = combined.filter((q) => q.difficulty.toLowerCase() !== difficulty.toLowerCase());
      selected = [
        ...deterministicShuffle(exactDiff, `${chapterId}-${Date.now() % 997}`),
        ...deterministicShuffle(others, `${chapterId}-rest`)
      ];
    } else {
      selected = deterministicShuffle(combined, `${chapterId}-${Math.floor(Date.now() / 1000)}`);
    }

    return selected.slice(0, Math.min(count, selected.length)).map((q, index) => ({
      ...q,
      number: index + 1
    }));
  }

  Object.assign(Lumina, {
    QUESTION_SOURCE_LABEL,
    CUSTOM_CHAPTER_QUESTIONS,
    SAMPLE_QUESTION_BANK,
    getQuizQuestions
  });
})((window.Lumina = window.Lumina || {}));
