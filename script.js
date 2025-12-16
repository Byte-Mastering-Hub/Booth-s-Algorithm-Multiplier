document.addEventListener('DOMContentLoaded', () => {
    const multiplicandInput = document.getElementById('multiplicand');
    const multiplierInput = document.getElementById('multiplier');
    const calculateBtn = document.getElementById('calculate-btn');
    const errorMessage = document.getElementById('error-message');
    const stepsContainer = document.getElementById('steps-container');
    const resultContainer = document.getElementById('result-container');
    const stepsTableBody = document.getElementById('steps-table-body');
    const decimalResult = document.getElementById('decimal-result');
    const binaryResult = document.getElementById('binary-result');
    
    const BITS = 8; // Working with 8-bit numbers

    // --- Helper Functions ---

    /**
     * Converts a decimal number to its two's complement binary string.
     * @param {number} n - The decimal number.
     * @param {number} bits - The number of bits for the representation.
     * @returns {string} The binary string.
     */
    function toTwosComplement(n, bits) {
        if (n >= 0) {
            let binary = n.toString(2);
            return binary.padStart(bits, '0');
        } else {
            // For negative numbers
            let binary = (Math.pow(2, bits) + n).toString(2);
            return binary;
        }
    }
    
    /**
     * Converts a two's complement binary string to a decimal number.
     * @param {string} bin - The binary string.
     * @returns {number} The decimal number.
     */
    function twosComplementToDecimal(bin) {
        if (bin[0] === '0') {
            return parseInt(bin, 2);
        } else {
            return parseInt(bin, 2) - Math.pow(2, bin.length);
        }
    }

    /**
     * Adds two binary strings of the same length.
     * @param {string} bin1 - First binary string.
     * @param {string} bin2 - Second binary string.
     * @returns {string} The sum as a binary string, truncated to the original length.
     */
    function binaryAdd(bin1, bin2) {
        let sum = BigInt('0b' + bin1) + BigInt('0b' + bin2);
        let result = sum.toString(2);
        // Handle potential overflow by taking the last `bits` characters
        if (result.length > bin1.length) {
            return result.slice(result.length - bin1.length);
        }
        return result.padStart(bin1.length, '0');
    }

    /**
     * Performs an arithmetic right shift on combined registers A and Q.
     * @param {string} a - Accumulator binary string.
     * @param {string} q - Multiplier binary string.
     * @returns {{newA: string, newQ: string}} The shifted registers.
     */
    function arithmeticShiftRight(a, q) {
        const combined = a + q;
        const signBit = a[0]; // Preserve the sign bit
        const shifted = signBit + combined.slice(0, -1);
        const newA = shifted.substring(0, a.length);
        const newQ = shifted.substring(a.length);
        return { newA, newQ };
    }
    
    // --- Main Calculation Logic ---
    calculateBtn.addEventListener('click', () => {
        const multiplicandVal = parseInt(multiplicandInput.value);
        const multiplierVal = parseInt(multiplierInput.value);

        // --- Input Validation ---
        errorMessage.textContent = '';
        const minVal = -Math.pow(2, BITS - 1); // -128
        const maxVal = Math.pow(2, BITS - 1) - 1; // 127
        
        if (isNaN(multiplicandVal) || isNaN(multiplierVal)) {
            errorMessage.textContent = 'Please enter valid integer values.';
            return;
        }
        if (multiplicandVal < minVal || multiplicandVal > maxVal || multiplierVal < minVal || multiplierVal > maxVal) {
            errorMessage.textContent = `Inputs must be between ${minVal} and ${maxVal} for 8-bit calculation.`;
            return;
        }

        // --- Initialization ---
        stepsTableBody.innerHTML = '';
        let A = '0'.repeat(BITS);
        let Q = toTwosComplement(multiplierVal, BITS);
        let Q_minus_1 = '0';
        const M = toTwosComplement(multiplicandVal, BITS);
        const negM = toTwosComplement(-multiplicandVal, BITS);

        // Add initial state to table
        addTableRow(0, 'Initialization', A, Q, Q_minus_1);
        
        // --- Algorithm Loop ---
        for (let i = 1; i <= BITS; i++) {
            const lastBitQ = Q[BITS - 1];
            const bitsPair = lastBitQ + Q_minus_1;
            let action = '';

            if (bitsPair === '01') {
                // A = A + M
                A = binaryAdd(A, M);
                action = 'A = A + M';
            } else if (bitsPair === '10') {
                // A = A - M (A = A + negM)
                A = binaryAdd(A, negM);
                action = 'A = A - M';
            } else {
                // 00 or 11, do nothing
                action = 'No operation';
            }
            
            // Add row for the arithmetic operation
            if(action !== 'No operation') {
               addTableRow('', action, A, Q, Q_minus_1);
            }

            const lastQBitBeforeShift = Q[BITS - 1];
            // Arithmetic Shift Right
            const shifted = arithmeticShiftRight(A, Q);
            A = shifted.newA;
            Q = shifted.newQ;
            Q_minus_1 = lastQBitBeforeShift;
            
            addTableRow(i, 'ASR', A, Q, Q_minus_1);
        }
        
        // --- Display Results ---
        const finalBinary = A + Q;
        const finalDecimal = twosComplementToDecimal(finalBinary);
        
        decimalResult.textContent = finalDecimal;
        binaryResult.textContent = `${A} ${Q}`;

        stepsContainer.classList.remove('hidden');
        resultContainer.classList.remove('hidden');
    });

    function addTableRow(step, action, a, q, q_minus_1) {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${step || ''}</td>
            <td>${action}</td>
            <td>${a}</td>
            <td>${q}</td>
            <td>${q_minus_1}</td>
        `;
        stepsTableBody.appendChild(row);
    }
});

