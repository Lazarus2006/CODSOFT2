use std::cmp::{max , min};
use wasm_bindgen::prelude::*;

const WIN_LINES: [[usize; 3]; 8] = [
    [0 , 1 , 2] , [3 , 4 , 5] , [6 , 7 , 8]
    ,[0 , 3 , 6] ,[1 , 4 , 7] , [2 , 5 , 8]
    ,[0 , 4 , 8] , [2 , 4 , 6]];

fn parse_board(board_str: &str)->[char;9]{
    let mut spaces = [' ' ; 9];
    for (i , ch) in board_str.chars().take(9).enumerate(){
        spaces[i] = ch;
    }
    spaces
}

#[wasm_bindgen]
pub fn get_computer_move(board_str: &str , player: char , computer:char)-> i32{
    let mut spaces = parse_board(board_str);
    computer_move(&mut spaces , player , computer)
}

#[wasm_bindgen]
pub fn get_game_status(board_str: &str , player:char , computer:char)->String{
    let spaces = parse_board(board_str);
    if evaluate(&spaces, computer, player) == 10 {
        "computer_win".to_string()
    } else if evaluate(&spaces, computer, player) == -10 {
        "player_win".to_string()
    } else if check_draw(&spaces){
        "draw".to_string()
    } else {
        "ongoing".to_string()
    }
}

fn computer_move(spaces:&mut[char ; 9] , player:char , computer:char)-> i32{
    let mut bestscore:i32 = i32::MIN;
    let mut bestmove:i32 = -1;
    for i in 0..9{
        if spaces[i] == ' '{
            spaces[i] = computer;
            let move_score:i32 = minimax(spaces , false , computer , player ,0, i32::MIN , i32::MAX);
            spaces[i] = ' ';

            if move_score >= bestscore{
                bestmove = i as i32;
                bestscore = move_score;
            }
        }
    }
    bestmove
}


fn minimax(spaces:&mut[char ; 9] , ismaximizing:bool , computer:char , player:char, depth:i32,mut alpha:i32 ,mut beta:i32)-> i32{
    let score:i32 = evaluate(spaces , computer , player); 
    if score == 10 {
        return score - depth;
    }
    if score == -10 {
        return score + depth;
    }

    let mut best_score:i32 = if ismaximizing { i32::MIN } else { i32::MAX };
    let mut found_move:bool = false;

    for i in 0..9{
        if spaces[i] == ' '{
            found_move = true;
            spaces[i] = if ismaximizing {computer} else {player};
            let move_score:i32 = minimax(spaces, !ismaximizing, computer, player, depth +1 ,alpha, beta);
            spaces[i] = ' ';
            if ismaximizing{
                best_score = max(best_score , move_score);
                alpha = max(alpha , best_score);
            }
            else{
                best_score = min(best_score , move_score);
                beta = min(beta , best_score);
            }
            if beta <= alpha{
                break;
            }
        }
    }
    if !found_move{
        return 0;
    }
    best_score
}

fn evaluate(spaces:&[char ; 9], computer:char  , player: char) -> i32{
    for[a , b , c] in WIN_LINES{
        let marker = spaces[a];
        if marker != ' ' && marker == spaces[b] && marker == spaces[c]{
            if marker == computer{
                return 10;
            }
            else if marker == player{
                return  -10;
            }
        }
    }
    0
}

fn check_draw(spaces:&[char ; 9])-> bool{
    for i in 0..9{
        if spaces[i] == ' '{
            return false;
        }
    }
    true
}
