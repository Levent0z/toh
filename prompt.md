# Original Prompt

Build a text-based game running on the terminal using TypeScript and bun. This game will be Towers of Hanoi, which had 3 spindles. In the beginning of a new game, all pegs are on the first (left-most) spindle, stacked from largest to smallest from the floor to the top (i.e. the largest peg is on the bottom). The goal of the game is to move all pegs to the right-most  spindle. The rule is that only one peg can be moved at a time, and it can only land on the ground, or a peg that is larger than it. At each round, the user will first press a key to select the "from" spingle, and then another to select to "to" spindle. When the choice is made, amd the move is made, redraw the spindles with the new state, using ascii characters. If the move is invalid, indicate a warning, but don't move any pegs. When the game is won, display the number of moves it took. Each peg can take at most 5 pegs.


# Next prompt

Build a text-based application where the user is allowed to press left arrow, bottom arrow, right arrow, the character 's' or 'q'. When the user presses any of these keys, it will display the text which key was pressed. If the user presses `q`, the application will exit. You can implement this using Node or Bun.
 