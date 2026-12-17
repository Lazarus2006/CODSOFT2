import init, { get_computer_move, get_game_status } from './pkg/tic_tac_toe.js';
import { registerEngine } from './ui.js';

export async function initEngine() {
    await init();
    registerEngine({ get_computer_move, get_game_status });
}