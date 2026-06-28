const GRID_SIZE = 9;
const CANVAS_RES = 250; // Resolution of each canvas pixel box

// 1. Define the Genotype (9 structural genes)
// Genes control: depth, angles, lengths, and changes per generation
let parentGenome = [6, 45, 30, 15, 12, 12, 1, 1, 1]; 

function createMutation(baseGenome) {
    return baseGenome.map((gene, index) => {
        // Depth gene (index 0) stays between 2 and 8
        if (index === 0) {
            const change = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
            return Math.max(2, Math.min(8, gene + change));
        }
        // Angle/Length genes shift slightly up or down
        const mutationAmount = (Math.random() * 2 - 1) * (gene * 0.2); 
        return Math.round(gene + mutationAmount);
    });
}

// 2. Define the Phenotype (Recursive drawing tree)
function drawBiomorph(ctx, x, y, length, angle, depth, genome) {
    if (depth === 0) return;

    const [_, angle1, angle2, branchFactor, len1, len2] = genome;

    // Calculate endpoint using basic trigonometry
    const rad = (angle * Math.PI) / 180;
    const nextX = x + length * Math.cos(rad);
    const nextY = y + length * Math.sin(rad);

    // Draw the bone
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(nextX, nextY);
    ctx.stroke();

    // Symmetrical branching branching out
    const nextLength1 = length * (len1 / 20);
    const nextLength2 = length * (len2 / 20);

    drawBiomorph(ctx, nextX, nextY, nextLength1, angle - angle1, depth - 1, genome);
    drawBiomorph(ctx, nextX, nextY, nextLength2, angle + angle2, depth - 1, genome);
}

// 3. Render Loop Architecture
function initGame() {
    const grid = document.getElementById('game-grid');
    grid.innerHTML = ''; // Clear out old grid

    for (let i = 0; i < GRID_SIZE; i++) {
        const isParent = i === 4; // Center square is the parent
        const genome = isParent ? parentGenome : createMutation(parentGenome);

        // Build HTML wrapper structures safely
        const cell = document.createElement('div');
        cell.className = `cell ${isParent ? 'parent' : ''}`;
        
        const label = document.createElement('div');
        label.className = 'label';
        label.innerText = isParent ? 'Parent' : `Mutant ${i + 1}`;
        
        const canvas = document.createElement('canvas');
        canvas.width = CANVAS_RES;
        canvas.height = CANVAS_RES;
        
        cell.appendChild(label);
        cell.appendChild(canvas);
        grid.appendChild(cell);

        // Draw organism onto the canvas
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = isParent ? '#ff2e63' : '#00adb5';
        ctx.lineWidth = 1.5;
        
        // Start recursive drawing from the center of each card canvas box
        drawBiomorph(ctx, CANVAS_RES / 2, CANVAS_RES / 2 + 20, 40, -90, genome[0], genome);

        // Click interaction: select new parent!
        cell.addEventListener('click', () => {
            parentGenome = genome;
            initGame();
        });
    }
}

window.onload = initGame;