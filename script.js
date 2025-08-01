    lucide.createIcons();
    
    const shifts = ['Pagi', 'Malam', 'Off'];
    const shiftColors = {
    	'Pagi': 'bg-success/10 text-success border border-success/30',
    	'Malam': 'bg-warning/10 text-warning border border-warning/30',
    	'Off': 'bg-error/10 text-error border border-error/30'
    };
    const startShift = { A: 1, B: 2, C: 0 };
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    
    const calendarEl = document.getElementById('calendar');
    const teamSelect = document.getElementById('teamSelect');
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    const liburList = document.getElementById('liburList');
    const today = new Date();
    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();
    let liburCache = {};
    
    for (let i = 0; i < 12; i++) {
    	const opt = document.createElement('option');
    	opt.value = i;
    	opt.textContent = monthNames[i];
    	monthSelect.appendChild(opt);
    }
    
    for (let y = 2025; y <= 2035; y++) {
    	const opt = document.createElement('option');
    	opt.value = y;
    	opt.textContent = y;
    	yearSelect.appendChild(opt);
    }
    
    monthSelect.value = currentMonth;
    yearSelect.value = currentYear;
    
    async function fetchLibur(year) {
    	if (liburCache[year]) return liburCache[year];
    	const res = await fetch(`https://api-harilibur.vercel.app/api?year=${year}`);
    	const data = await res.json();
    	liburCache[year] = data;
    	return data;
    }
    
    async function generateCalendar(team, year, month) {
    	calendarEl.innerHTML = '';
    	liburList.innerHTML = '';
    	const daysInMonth = new Date(year, month + 1, 0).getDate();
    	const firstDay = new Date(year, month, 1).getDay();
    	
    	const liburData = await fetchLibur(year);
    	const liburMap = liburData.reduce((acc, item) => {
    		const d = new Date(item.date + 'T00:00:00');
    		const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    		acc[key] = item.name;
    		return acc;
    	}, {});
    	
    	let shiftIndex = { ...startShift };
    	const baseDate = new Date(2025, 7, 1);
    	const targetDate = new Date(year, month, 1);
    	const daysBetween = Math.floor((targetDate - baseDate) / (1000 * 60 * 60 * 24));
    	
    	for (let i = 0; i < daysBetween; i++) {
    		['A', 'B', 'C'].forEach(t => {
    			shiftIndex[t] = (shiftIndex[t] + 1) % shifts.length;
    		});
    	}
    	
    	for (let i = 0; i < firstDay; i++) {
    		const empty = document.createElement('div');
    		empty.className = 'h-14';
    		calendarEl.appendChild(empty);
    	}
    	
    	const liburBulanIni = [];
    	
    	for (let date = 1; date <= daysInMonth; date++) {
    		const shift = shifts[shiftIndex[team]];
    		const colorClass = shiftColors[shift];
    		
    		const cell = document.createElement('div');
    		cell.className = `h-14 flex items-center justify-center rounded-md text-sm font-medium ${colorClass}`;
    		
    		const isToday =
    			year === today.getFullYear() &&
    			month === today.getMonth() &&
    			date === today.getDate();
    		
    		const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
    		const libur = liburMap[dateStr];
    		if (libur) {
    			cell.classList.add("ring-2", "ring-red-400");
    			liburBulanIni.push(`${date} ${monthNames[month]} – ${libur}`);
    		}
    		
    		const label = document.createElement('span');
    		label.textContent = date;
    		if (isToday) label.className = 'today';
    		cell.appendChild(label);
    		
    		calendarEl.appendChild(cell);
    		
    		['A', 'B', 'C'].forEach(t => {
    			shiftIndex[t] = (shiftIndex[t] + 1) % shifts.length;
    		});
    	}
    	
    	if (liburBulanIni.length > 0) {
    		liburList.innerHTML = `<strong>📅 Libur bulan ${monthNames[month]} ${year}:</strong><ul class="mt-1 list-disc list-inside text-red-600">` +
    			liburBulanIni.map(l => `<li>${l}</li>`).join('') + '</ul>';
    	}
    	
    	calendarEl.classList.remove('fade');
    	calendarEl.classList.add('show');
    }
    
    function updateCalendarWithFade() {
    	calendarEl.classList.remove('show');
    	calendarEl.classList.add('fade');
    	setTimeout(() => {
    		generateCalendar(
    			teamSelect.value,
    			parseInt(yearSelect.value),
    			parseInt(monthSelect.value)
    		);
    	}, 300);
    }
    
    [teamSelect, monthSelect, yearSelect].forEach(el => {
    	el.addEventListener('change', updateCalendarWithFade);
    });
    
    // Swipe to change month
    let startX = null;
    calendarEl.addEventListener('touchstart', e => startX = e.touches[0].clientX);
    calendarEl.addEventListener('touchend', e => {
    	if (startX === null) return;
    	const endX = e.changedTouches[0].clientX;
    	handleSwipe(startX, endX);
    	startX = null;
    });
    calendarEl.addEventListener('mousedown', e => startX = e.clientX);
    calendarEl.addEventListener('mouseup', e => {
    	if (startX === null) return;
    	const endX = e.clientX;
    	handleSwipe(startX, endX);
    	startX = null;
    });
    
    function handleSwipe(start, end) {
    	const diff = end - start;
    	if (Math.abs(diff) > 50) {
    		let month = parseInt(monthSelect.value);
    		let year = parseInt(yearSelect.value);
    		if (diff > 0) {
    			if (month === 0 && year > 2025) {
    				monthSelect.value = 11;
    				yearSelect.value = year - 1;
    			} else {
    				monthSelect.value = month - 1;
    			}
    		} else {
    			if (month === 11 && year < 2035) {
    				monthSelect.value = 0;
    				yearSelect.value = year + 1;
    			} else {
    				monthSelect.value = month + 1;
    			}
    		}
    		updateCalendarWithFade();
    	}
    }
    
    generateCalendar(teamSelect.value, currentYear, currentMonth);