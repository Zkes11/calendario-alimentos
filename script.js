const motivationalMessages = [
    "Cada comida es un acto de amor propio. Estás haciendo un gran trabajo. 💜",
    "Tu cuerpo merece ser nutrido, no castigado. Eres valioso/a. 🌟",
    "No hay alimentos buenos o malos, solo alimentos que nutren tu cuerpo. 🍎",
    "Comer es un derecho, no un privilegio que debas ganarte. 💖",
    "Hoy eliges cuidarte. Eso es valentía. 🦋",
    "Tu recuperación no es lineal, y está bien. Sigue adelante. 🌈",
    "Mereces disfrutar de la comida sin culpa. 🌸"
];

let currentDay = 'lunes';
let userProfile = {};
let personalizedMeals = {};
let mealProgress = {};
let dailyCalories = {};

// Base de datos de calorías aproximadas por 100g o porción estándar
const foodCalories = {
    'Pechuga de pollo': 165, 'Pescado blanco': 110, 'Claras de huevo': 17, 
    'Atún': 130, 'Salmón': 206, 'Huevos': 155, 'Pavo': 135, 'Carne magra': 250,
    'Arroz integral': 216, 'Avena': 389, 'Pan integral': 70, 'Batata': 86,
    'Quinoa': 120, 'Pasta integral': 131, 'Lentejas': 116,
    'Brócoli': 34, 'Espinacas': 23, 'Zanahoria': 41, 'Tomate': 18,
    'Lechuga': 15, 'Calabacín': 17, 'Pimentón': 26, 'Coliflor': 25,
    'Manzana': 52, 'Plátano': 89, 'Naranja': 47, 'Fresas': 32,
    'Kiwi': 61, 'Papaya': 43, 'Pera': 57, 'Mango': 60,
    'Almendras': 50, 'Yogur griego': 59, 'Aguacate': 160, 'Hummus': 166,
    'Aceite de oliva': 120, 'Mantequilla de maní': 94,
    'Leche': 42, 'Queso': 80, 'Kéfir': 41, 'Café': 2, 'Té': 1
};

const weekDays = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

// Rotación de mensajes motivacionales
function rotateMotivation() {
    const box = document.getElementById('motivationBox');
    const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    box.style.animation = 'none';
    setTimeout(() => {
        box.textContent = randomMessage;
        box.style.animation = 'fadeIn 1s ease-in';
    }, 10);
}

setInterval(rotateMotivation, 10000);

// ===== NUEVAS FUNCIONES PARA IMC Y CALORÍAS =====

// Calcular IMC (Índice de Masa Corporal)
function calculateIMC(weight, height) {
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
}

// Determinar categoría de IMC
function getIMCCategory(imc) {
    if (imc < 18.5) return { text: 'Bajo Peso', class: 'bajo-peso' };
    if (imc < 25) return { text: 'Normal', class: 'normal' };
    if (imc < 30) return { text: 'Sobrepeso', class: 'sobrepeso' };
    return { text: 'Obesidad', class: 'obesidad' };
}

// Calcular calorías diarias requeridas (Fórmula Mifflin-St Jeor)
function calculateDailyCalories(profile) {
    let bmr;
    
    // TMB (Tasa Metabólica Basal)
    if (profile.sex === 'masculino') {
        bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) + 5;
    } else {
        bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * profile.age) - 161;
    }

    // Multiplicadores de actividad
    const activityMultipliers = {
        'sedentario': 1.2,
        'ligero': 1.375,
        'moderado': 1.55,
        'activo': 1.725
    };

    return Math.round(bmr * (activityMultipliers[profile.activity] || 1.2));
}

// Estimar calorías de un alimento
function estimateCalories(foodItem) {
    let totalCalories = 0;
    let foundMatch = false;
    
    for (let key in foodCalories) {
        if (foodItem.toLowerCase().includes(key.toLowerCase())) {
            let multiplier = 1;
            
            // Ajustar por porciones mencionadas
            if (foodItem.includes('100g') || foodItem.includes('(100g)')) multiplier = 1;
            else if (foodItem.includes('120g') || foodItem.includes('(120g)')) multiplier = 1.2;
            else if (foodItem.includes('150g') || foodItem.includes('(150g)')) multiplier = 1.5;
            else if (foodItem.includes('200g') || foodItem.includes('(200g)')) multiplier = 2;
            else if (foodItem.includes('1/2')) multiplier = 0.5;
            else if (foodItem.includes('1/3')) multiplier = 0.33;
            else if (foodItem.includes('1/4')) multiplier = 0.25;
            else if (foodItem.includes('(10)')) multiplier = 0.3;
            else if (foodItem.includes('(15)')) multiplier = 0.5;
            
            totalCalories += Math.round(foodCalories[key] * multiplier);
            foundMatch = true;
        }
    }
    
    return foundMatch ? totalCalories : 80; // Valor por defecto si no se encuentra
}

// Actualizar display de calorías
function updateCaloriesDisplay() {
    const target = calculateDailyCalories(userProfile);
    const consumed = dailyCalories[currentDay] || 0;
    const remaining = Math.max(0, target - consumed);
    const progress = Math.min(100, Math.round((consumed / target) * 100));

    document.getElementById('consumedCalories').textContent = consumed;
    document.getElementById('remainingCalories').textContent = remaining;
    document.getElementById('calorieProgress').textContent = progress + '%';
    
    // Cambiar color según progreso
    const progressEl = document.getElementById('calorieProgress');
    if (progress < 50) {
        progressEl.style.color = '#ff6b6b';
    } else if (progress < 90) {
        progressEl.style.color = '#ffa502';
    } else {
        progressEl.style.color = '#4caf50';
    }
}

// ===== FIN NUEVAS FUNCIONES =====

function calculateNutritionalGoal(profile) {
    const imc = parseFloat(calculateIMC(profile.weight, profile.height));
    
    if (imc < 18.5) return 'superavit';
    if (imc > 25) return 'deficit';
    return 'mantenimiento';
}

function generateCalendar() {
    userProfile = {
        age: parseInt(document.getElementById('age').value),
        sex: document.getElementById('sex').value,
        height: parseFloat(document.getElementById('height').value),
        weight: parseFloat(document.getElementById('weight').value),
        activity: document.getElementById('activity').value
    };

    if (!userProfile.age || !userProfile.sex || !userProfile.height || !userProfile.weight || !userProfile.activity) {
        alert('Por favor completa todos los campos de tu perfil');
        return;
    }

    // Calcular y mostrar IMC
    const imc = calculateIMC(userProfile.weight, userProfile.height);
    const imcCategory = getIMCCategory(parseFloat(imc));
    
    document.getElementById('imcValue').textContent = imc;
    document.getElementById('heightDisplay').textContent = userProfile.height;
    document.getElementById('weightDisplay').textContent = userProfile.weight;
    
    const categoryElement = document.getElementById('imcCategory');
    categoryElement.textContent = imcCategory.text;
    categoryElement.className = 'imc-category ' + imcCategory.class;
    
    document.getElementById('imcSection').style.display = 'block';

    // Calcular calorías objetivo
    const targetCals = calculateDailyCalories(userProfile);
    document.getElementById('targetCalories').textContent = targetCals;
    
    document.getElementById('caloriesSection').classList.remove('hidden');

    // Generar menú
    const goal = calculateNutritionalGoal(userProfile);
    personalizedMeals = generateWeekMeals(goal);
    
    // Inicializar calorías diarias
    initializeDailyCalories();
    
    // Cargar progreso guardado
    loadMealProgress();

    alert(`✅ ¡Calendario personalizado generado!\n\n📊 IMC: ${imc} (${imcCategory.text})\n🔥 Calorías diarias: ${targetCals} kcal\n📏 Estatura: ${userProfile.height} cm\n⚖️ Peso: ${userProfile.weight} kg`);

    document.getElementById('calendarSection').classList.remove('hidden');
    loadMeals(currentDay);
    updateCaloriesDisplay();
}

function initializeDailyCalories() {
    const saved = JSON.parse(localStorage.getItem('dailyCalories') || '{}');
    dailyCalories = saved;
    
    // Inicializar días que no existan
    weekDays.forEach(day => {
        if (!dailyCalories[day]) {
            dailyCalories[day] = 0;
        }
    });
}

function loadMealProgress() {
    const saved = JSON.parse(localStorage.getItem('mealProgress') || '{}');
    mealProgress = saved;
}

function selectDay(day) {
    currentDay = day;
    const buttons = document.querySelectorAll('.day-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    loadMeals(day);
    
    if (day !== 'consejos') {
        updateCaloriesDisplay();
    }
}

function generateWeekMeals(goal) {
    const meals = {};
    const mealTemplates = {
        desayuno: [
            ['Avena (1/2 taza) con plátano', 'Yogur griego', 'Almendras (10)', 'Café o té'],
            ['Tostadas integrales (2) con aguacate (1/4)', 'Huevos revueltos (2)', 'Naranja', 'Té verde'],
            ['Batido de fresas con yogur', 'Pan integral tostado', 'Mantequilla de maní (1 cda)'],
            ['Tortilla de vegetales con espinacas', 'Pan integral tostado', 'Manzana', 'Café'],
            ['Avena con canela y miel', 'Kéfir', 'Almendras (10)', 'Té de hierbas'],
            ['Pan integral con aguacate', 'Pechuga de pavo (50g)', 'Kiwi', 'Café'],
            ['Yogur griego con fresas', 'Avena (1/3 taza)', 'Almendras (15)', 'Té']
        ],
        snack: [
            ['Manzana', 'Almendras (15)'],
            ['Yogur natural', 'Fresas (1 taza)'],
            ['Hummus con palitos de zanahoria', 'Té verde'],
            ['Plátano pequeño', 'Mantequilla de maní (1 cda)'],
            ['Yogur griego con miel'],
            ['Kiwi', 'Almendras (10)']
        ],
        almuerzo: [
            ['Pechuga de pollo (120g) a la plancha', 'Ensalada de brócoli, tomate y lechuga', 'Arroz integral (1/2 taza)', 'Aceite de oliva (1 cda)'],
            ['Salmón (100g) al horno', 'Espinacas al vapor con ajo', 'Batata asada (120g)', 'Aguacate (1/4)'],
            ['Lentejas guisadas con vegetales', 'Quinoa (1/2 taza)', 'Ensalada verde mixta', 'Aceite de oliva'],
            ['Pechuga de pavo (120g)', 'Mix de vegetales al vapor', 'Arroz integral (1/2 taza)', 'Ensalada fresca'],
            ['Atún (120g) con vegetales', 'Pasta integral (60g)', 'Ensalada de tomate y pepino', 'Aceite de oliva'],
            ['Pollo (120g) con especias', 'Calabacín y pimentón salteados', 'Quinoa (1/2 taza)', 'Ensalada'],
            ['Pescado blanco (120g)', 'Brócoli y zanahoria al vapor', 'Batata (120g)', 'Aguacate (1/4)']
        ],
        cena: [
            ['Crema de calabacín casera', 'Pechuga de pollo (100g) a la plancha', 'Ensalada verde abundante', 'Té de manzanilla'],
            ['Salmón (100g) al limón', 'Espinacas salteadas', 'Ensalada mixta', 'Té de hierbas'],
            ['Sopa de lentejas rojas', 'Pan integral tostado', 'Ensalada de tomate y pepino', 'Infusión digestiva'],
            ['Pechuga de pavo (100g)', 'Coliflor al vapor', 'Ensalada fresca', 'Té relajante'],
            ['Tortilla de vegetales (brócoli, cebolla)', 'Pan integral', 'Ensalada verde', 'Té de tilo'],
            ['Pescado blanco (100g) al horno', 'Calabacín y tomate asados', 'Ensalada de rúcula', 'Infusión'],
            ['Pollo (100g) con hierbas', 'Vegetales al vapor variados', 'Ensalada mixta', 'Té verde']
        ]
    };

    weekDays.forEach((day, index) => {
        meals[day] = [
            { name: 'Desayuno', icon: '🌅', time: '7:00-9:00 AM', items: mealTemplates.desayuno[index % 7], tip: 'Come despacio y disfruta cada bocado.' },
            { name: 'Snack Matutino', icon: '🍎', time: '10:30 AM', items: mealTemplates.snack[index % 6], tip: 'Escucha las señales de hambre de tu cuerpo.' },
            { name: 'Almuerzo', icon: '🍽️', time: '12:30-2:00 PM', items: mealTemplates.almuerzo[index % 7], tip: 'Llena tu plato de colores. Come con consciencia.' },
            { name: 'Snack Vespertino', icon: '🥤', time: '4:00 PM', items: mealTemplates.snack[(index + 1) % 6], tip: 'Este refrigerio te dará energía para el resto del día.' },
            { name: 'Cena', icon: '🌙', time: '7:00-8:30 PM', items: mealTemplates.cena[index % 7], tip: 'Cena ligero pero nutritivo. Descansa bien.' }
        ];
    });

    return meals;
}

function loadMeals(day) {
    if (day === 'consejos') {
        loadAdvice();
        return;
    }

    const container = document.getElementById('mealsContainer');
    container.innerHTML = '';

    const meals = personalizedMeals[day] || [];

    if (meals.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">Por favor genera tu calendario primero.</p>';
        return;
    }

    meals.forEach((meal, mealIndex) => {
        const mealCard = document.createElement('div');
        mealCard.className = 'meal-card';
        
        const mealKey = `${day}-${mealIndex}`;
        const isCompleted = mealProgress[mealKey] || false;
        
        if (isCompleted) {
            mealCard.classList.add('completed');
        }
        
        // Calcular calorías totales de la comida
        let mealTotalCalories = 0;
        let itemsHtml = meal.items.map(item => {
            const itemCalories = estimateCalories(item);
            mealTotalCalories += itemCalories;
            return `
                <div class="meal-item">
                    <span>✓ ${item}</span>
                    <span class="meal-calories">${itemCalories} kcal</span>
                </div>
            `;
        }).join('');

        mealCard.innerHTML = `
            <div class="meal-header">
                <h3><span class="meal-icon">${meal.icon}</span>${meal.name}</h3>
                <label class="checkbox-container">
                    <input type="checkbox" 
                           id="check-${mealKey}" 
                           ${isCompleted ? 'checked' : ''}
                           onchange="toggleMealCompletion('${day}', ${mealIndex}, ${mealTotalCalories})">
                    <span class="checkbox-label">${isCompleted ? '¡Completado! 🎉' : 'Marcar como completado'}</span>
                </label>
            </div>
            <p style="color: #666; margin-bottom: 10px;">⏰ ${meal.time} | 🔥 Total: <strong>${mealTotalCalories} kcal</strong></p>
            <div class="meal-content">
                ${itemsHtml}
            </div>
            <div class="mindful-tip">
                <strong>💭 Tip de Alimentación Consciente:</strong><br>
                ${meal.tip}
            </div>
        `;
        
        container.appendChild(mealCard);
    });
}

function toggleMealCompletion(day, mealIndex, mealCalories) {
    const mealKey = `${day}-${mealIndex}`;
    const wasCompleted = mealProgress[mealKey] || false;
    
    // Alternar estado
    mealProgress[mealKey] = !wasCompleted;
    
    // Actualizar calorías del día
    if (mealProgress[mealKey]) {
        // Se marcó como completado - SUMAR calorías
        dailyCalories[day] = (dailyCalories[day] || 0) + mealCalories;
    } else {
        // Se desmarcó - RESTAR calorías
        dailyCalories[day] = Math.max(0, (dailyCalories[day] || 0) - mealCalories);
    }
    
    // Guardar en localStorage
    localStorage.setItem('mealProgress', JSON.stringify(mealProgress));
    localStorage.setItem('dailyCalories', JSON.stringify(dailyCalories));
    
    // Recargar vista
    loadMeals(day);
    updateCaloriesDisplay();
}

function loadAdvice() {
    const goal = calculateNutritionalGoal(userProfile);
    const container = document.getElementById('mealsContainer');
    
    const adviceData = generatePersonalizedAdvice(goal, userProfile);
    
    const exerciseCard = `
        <div class="advice-card">
            <h3><span class="advice-icon">🏃‍♀️</span>Actividad Física Recomendada</h3>
            <div class="advice-content">
                <ul class="advice-list">
                    ${adviceData.exercise.map(item => `<li>✓ ${item}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
    
    const nutritionCard = `
        <div class="advice-card">
            <h3><span class="advice-icon">🥗</span>Prioridades Nutricionales</h3>
            <div class="advice-content">
                <p style="margin-bottom: 15px;"><strong>Debes AUMENTAR:</strong></p>
                <ul class="advice-list">
                    ${adviceData.increase.map(item => `<li><strong>➕</strong> ${item}</li>`).join('')}
                </ul>
                <p style="margin: 20px 0 15px;"><strong>Debes MODERAR:</strong></p>
                <ul class="advice-list">
                    ${adviceData.moderate.map(item => `<li><strong>⚖️</strong> ${item}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
    
    const habitsCard = `
        <div class="advice-card">
            <h3><span class="advice-icon">⭐</span>Hábitos Saludables</h3>
            <div class="advice-content">
                <ul class="advice-list">
                    ${adviceData.habits.map(item => `<li>✨ ${item}</li>`).join('')}
                </ul>
            </div>
        </div>
    `;
    
    const prioritiesCard = `
        <div class="advice-card">
            <h3><span class="advice-icon">🎯</span>Tus Prioridades Esta Semana</h3>
            <div class="advice-content">
                ${adviceData.priorities.map((item, index) => {
                    let badge = 'high';
                    if (index === 1) badge = 'medium';
                    if (index === 2) badge = 'low';
                    return `<span class="priority-badge ${badge}">${index + 1}. ${item}</span>`;
                }).join('')}
            </div>
        </div>
    `;
    
    const motivationCard = `
        <div class="motivation-card">
            ${adviceData.motivation}
        </div>
    `;
    
    container.innerHTML = exerciseCard + nutritionCard + habitsCard + prioritiesCard + motivationCard;
}

function generatePersonalizedAdvice(goal, profile) {
    const advice = {
        deficit: {
            exercise: [
                '<strong>Cardio moderado:</strong> 30-45 minutos, 4-5 veces por semana (caminar rápido, nadar, bicicleta)',
                '<strong>Entrenamiento de fuerza:</strong> 2-3 veces por semana para mantener masa muscular',
                '<strong>NEAT (actividad diaria):</strong> Aumenta pasos diarios, usa escaleras, muévete cada hora',
                '<strong>Yoga o estiramientos:</strong> 2 veces por semana para flexibilidad y reducción de estrés'
            ],
            increase: [
                'Vegetales de hoja verde (espinaca, lechuga, brócoli) - bajos en calorías, ricos en nutrientes',
                'Proteína magra en cada comida - aumenta saciedad y preserva músculo',
                'Agua: mínimo 2-3 litros diarios - a veces confundimos sed con hambre',
                'Fibra (verduras, frutas, granos integrales) - te mantiene satisfecho/a por más tiempo'
            ],
            moderate: [
                'Carbohidratos refinados (pan blanco, arroz blanco, azúcares)',
                'Grasas saturadas (frituras, embutidos, mantequilla en exceso)',
                'Snacks procesados y bebidas azucaradas',
                'Porciones de aceite - usa spray o mide con cucharita'
            ],
            habits: [
                'Come despacio y mastica bien - toma al menos 20 minutos por comida',
                'Usa platos más pequeños - ayuda al control de porciones visual',
                'Planifica tus comidas con anticipación - evita decisiones impulsivas',
                'Duerme 7-8 horas - el mal sueño aumenta el hambre y antojos',
                'Lleva un diario de comidas y emociones - identifica patrones',
                'Celebra victorias no relacionadas con la báscula (más energía, mejor ánimo)'
            ],
            priorities: [
                'Control de porciones sin restricción extrema',
                'Aumentar actividad física gradualmente',
                'Hidratación constante durante el día'
            ],
            motivation: '🌟 Recuerda: No estás a dieta, estás creando un estilo de vida saludable. Cada elección nutritiva es un acto de amor propio. El progreso no es lineal, pero cada día te acerca más a tu mejor versión. ¡Eres más fuerte de lo que crees! 💪'
        },
        mantenimiento: {
            exercise: [
                '<strong>Ejercicio variado:</strong> Combina cardio y fuerza 4-5 veces por semana',
                '<strong>Entrenamiento funcional:</strong> Movimientos que imiten actividades diarias',
                '<strong>Flexibilidad:</strong> Yoga o pilates 2 veces por semana',
                '<strong>Actividades recreativas:</strong> Baile, deportes, caminatas en naturaleza'
            ],
            increase: [
                'Variedad de colores en tu plato - diferentes nutrientes en cada color',
                'Alimentos frescos y de temporada - mejor sabor y más nutrientes',
                'Grasas saludables (aguacate, frutos secos, aceite de oliva) - esenciales para tu salud',
                'Comidas caseras - mayor control de ingredientes y calidad'
            ],
            moderate: [
                'Alimentos ultraprocesados - prefiere comida real',
                'Azúcares añadidos - lee etiquetas nutricionales',
                'Alcohol - afecta sueño, recuperación y decisiones alimenticias',
                'Sal excesiva - usa especias y hierbas para dar sabor'
            ],
            habits: [
                'Come con atención plena - sin pantallas ni distracciones',
                'Escucha las señales de hambre y saciedad de tu cuerpo',
                'Prepara comidas con anticipación - facilita elecciones saludables',
                'Mantén horarios regulares de comida - estabiliza energía y metabolismo',
                'Practica gratitud antes de comer - mejora tu relación con la comida',
                'Experimenta con nuevas recetas saludables - mantén la alimentación interesante'
            ],
            priorities: [
                'Mantener balance y variedad en la alimentación',
                'Ejercicio regular y consistente',
                'Gestión del estrés y descanso adecuado'
            ],
            motivation: '⚖️ Tu cuerpo está en equilibrio. Sigue honrando sus necesidades con amor y respeto. La consistencia es más importante que la perfección. Cada día que cuidas de ti mismo/a es un día de éxito. ¡Continúa brillando! ✨'
        },
        superavit: {
            exercise: [
                '<strong>Entrenamiento de fuerza:</strong> 4-5 veces por semana - fundamental para ganar masa muscular',
                '<strong>Cardio ligero:</strong> 20-30 minutos, 2-3 veces por semana - solo para salud cardiovascular',
                '<strong>Descanso activo:</strong> Caminatas suaves, yoga restaurativo',
                '<strong>IMPORTANTE:</strong> Duerme 8-9 horas - el músculo crece durante el descanso'
            ],
            increase: [
                'Frecuencia de comidas - come cada 2-3 horas (5-6 comidas diarias)',
                'Carbohidratos complejos en cada comida - tu fuente principal de energía',
                'Proteína de calidad - mínimo 1.6-2g por kg de peso corporal',
                'Grasas saludables generosas - calorías densas para ganar peso saludable',
                'Batidos calóricos entre comidas - más fácil beber calorías que comerlas'
            ],
            moderate: [
                'Alimentos muy voluminosos que te llenan rápido (ensaladas gigantes)',
                'Bebidas dietéticas o bajas en calorías - necesitas calorías',
                'Cardio excesivo - quema calorías que necesitas para ganar peso',
                'Ayunos prolongados - come con regularidad'
            ],
            habits: [
                'NUNCA te saltes comidas - programa alarmas si es necesario',
                'Añade extras calóricos: mantequilla de maní, aceite, aguacate, frutos secos',
                'Bebe calorías: batidos, jugos naturales, leche entera',
                'Come incluso sin hambre - a veces necesitas comer por horario',
                'Ten snacks siempre contigo - almendras, barritas, dátiles',
                'Prioriza alimentos densos en calorías sobre voluminosos',
                'Descansa adecuadamente - el estrés quema calorías'
            ],
            priorities: [
                'Aumentar ingesta calórica de forma saludable',
                'Entrenamiento de fuerza constante',
                'Descanso y recuperación adecuados'
            ],
            motivation: '📈 Ganar peso saludable requiere paciencia y dedicación. No te compares con otros, tu cuerpo tiene su propio ritmo. Cada comida que completas es una victoria. Estás nutriendo tu cuerpo para que sea más fuerte. ¡Sigue adelante con determinación! 💪🌱'
        }
    };
    
    return advice[goal];
}