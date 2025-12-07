const readline = require('readline');

console.log("Welcome to our application!");
console.log("Press left arrow, down arrow, right arrow or 's' for character and press 'q' to quit.");

readline.emitKeypressEvents(process.stdin);
if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
}


const pegs = ['left', 'middle', 'right'];
const DISK_CHAR = '#';

class Table {
    fromPeg;
    toPeg;
    left;
    middle;
    right;
    size;   // number of disks
    totalMoves;
    validMoves;

    constructor(size) {
        this.size = size;
        this.init();
    }
    init() {
        this.fromPeg = 'left';
        this.toPeg = null;
        this.left = Array.from({ length: this.size }, (_, i) => this.size - i);
        this.middle = [];
        this.right = [];
        this.totalMoves = 0;
        this.validMoves = 0;
    }

    move() {
        const disk = this[this.fromPeg].pop();
        this[this.toPeg].push(disk);
        this.fromPeg = null;
        this.toPeg = null;
    }

    isGameOver() {
        return this.right.length === this.size;
    }

    display() {
        console.clear();
        const maxDiskWidth = this.size * 2; // disks are doubled in width visually
        const columnWidth = maxDiskWidth + 2; // base is two chars wider than the largest disk
        const padCentered = (content) => {
            const totalPadding = columnWidth - content.length;
            const leftPadding = Math.floor(totalPadding / 2);
            const rightPadding = totalPadding - leftPadding;
            return `${' '.repeat(leftPadding)}${content}${' '.repeat(rightPadding)}`;
        };
        const renderDisk = (disk) => {
            if (disk === undefined) {
                return padCentered('|');
            }
            return padCentered(DISK_CHAR.repeat(disk * 2));
        };

        const maxHeight = Math.max(this.left.length, this.middle.length, this.right.length, this.size);
        for (let i = maxHeight - 1; i >= 0; i--) {
            const leftDisk = renderDisk(this.left[i]);
            const middleDisk = renderDisk(this.middle[i]);
            const rightDisk = renderDisk(this.right[i]);
            console.log(`${leftDisk} ${middleDisk} ${rightDisk}`);
        }
        const base = '-'.repeat(columnWidth);
        console.log(`${base} ${base} ${base}`);

        const labels = ['L', 'M', 'R'].map(padCentered);
        console.log(`${labels[0]} ${labels[1]} ${labels[2]}`);

        const emptyColumn = ' '.repeat(columnWidth);
        let leftArrow = emptyColumn;
        let middleArrow = emptyColumn;
        let rightArrow = emptyColumn;
        if (this.fromPeg === 'left') {
            leftArrow = padCentered('^');
        } else if (this.fromPeg === 'middle') {
            middleArrow = padCentered('^');
        } else if (this.fromPeg === 'right') {
            rightArrow = padCentered('^');
        }
        console.log(`${leftArrow} ${middleArrow} ${rightArrow}`);

        if (this.isGameOver()) {
            console.log("Game Over! All disks moved to the right peg.");
            const fraction = `${this.validMoves}/${this.totalMoves || 0}`;
            console.log(`Valid moves: ${this.validMoves}`);
            console.log(`Total moves: ${this.totalMoves}`);
            console.log(`Ratio (valid/total): ${fraction}`);
            return;
        }

        if (this.nextSelection === 'from') {
            console.log('Select FROM peg using left, down or right arrow:');
        } else {
            console.log('Select TO peg using left, down or right arrow:');
        }
    }

    isPegEmpty(peg) {
        return this[peg].length === 0;
    }

    selectFromPeg(peg) {
        if (pegs.includes(peg) && !this.isPegEmpty(peg)) {
            this.fromPeg = peg;
        }
    }

    selectToPeg(peg) {
        if (!this.fromPeg) {
            return;
        }

        this.totalMoves += 1;
        if (pegs.includes(peg) && peg !== this.fromPeg && (this.isPegEmpty(peg) || this[this.fromPeg][this[this.fromPeg].length - 1] < this[peg][this[peg].length - 1])) {
            this.toPeg = peg;
            this.move();
            this.validMoves += 1;

        } else {
            this.fromPeg = null;
        }
    }

    get selectedPeg() {
        return this.fromPeg;
    }

    get toPeg() {
        return this.toPeg;
    }

    get nextSelection() {
        return this.fromPeg ? 'to' : 'from';
    }

};

const DEFAULT_TABLE_SIZE = 3;

const parseTableSize = (arg) => {
    if (arg === undefined) {
        return DEFAULT_TABLE_SIZE;
    }

    const parsed = Number.parseInt(arg, 10);

    if (Number.isNaN(parsed) || parsed < 1) {
        console.error("Invalid table size. Please provide a positive integer, e.g. `node app.js 4`.");
        process.exit(1);
    }

    return parsed;
};

const tableSize = parseTableSize(process.argv[2]);
const table = new Table(tableSize);
console.log(`Starting with ${tableSize} disk${tableSize === 1 ? '' : 's'}.`);
table.display();



process.stdin.on('keypress', (str, key) => {
    // exit on Ctrl+C as well
    if (key && key.ctrl && key.name === 'c') {
        console.log("Exiting the application.");
        process.exit(0);
    }

    switch (key.sequence) {
        case 'q':
            console.log("Exiting the application.");
            process.exit(0);
        case '\u001b[D': // left arrow (CSI)
        case '\u001bOD': // left arrow (SS3)
            if (table.nextSelection === 'from') {
                table.selectFromPeg('left');
            } else {
                table.selectToPeg('left');
            }
            break;
        case '\u001b[B': // down arrow (CSI)
        case '\u001bOB': // down arrow (SS3)
            if (table.nextSelection === 'from') {
                table.selectFromPeg('middle');
            } else {
                table.selectToPeg('middle');
            }
            break;
        case '\u001b[C': // right arrow (CSI)
        case '\u001bOC': // right arrow (SS3)
            if (table.nextSelection === 'from') {
                table.selectFromPeg('right');
            } else {
                table.selectToPeg('right');
            }
            break;
        default:
            break;
    }

    table.display();
    if (table.isGameOver()) {    
        process.exit(0);
    }
});
