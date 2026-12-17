use std::{cmp::{max, min}, io::{self, Write}};

fn main(){
    
    let mut spaces:[char;9] = [' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '];
    let (mut player, mut computer):(char,char) = ('A' , 'B');
    choose_sign(&mut player, &mut computer);
    draw_board(&spaces);
    moves(player, computer, &mut spaces);

}

fn draw_board(spaces:&[char ; 9]){
    clear_screen();
    println!("   |   |   ");
    println!(" {} | {} | {} ", spaces[0] , spaces[1] , spaces[2]);
    println!("___|___|___");
    println!("   |   |   ");
    println!(" {} | {} | {} ", spaces[3] , spaces[4] , spaces[5]);
    println!("___|___|___");
    println!("   |   |   ");
    println!(" {} | {} | {} ", spaces[6] , spaces[7] , spaces[8]);
    println!("   |   |   ");
}

fn choose_sign(player:&mut char ,computer:&mut char){
    loop{
        print!("Choose your sign( O / X ): ");
        io::stdout().flush().unwrap();

        let mut input= String::new();
        io::stdin().read_line(&mut input).expect("Failed to read input");
        
        match input.trim().to_ascii_uppercase().chars().next(){
            Some('X') =>{
                *player = 'X';
                *computer = 'O';
                break;
            }
            Some('O') =>{
                *player = 'O';
                *computer = 'X';
                break;
            }
            _ => println!("Invalid choice. Please enter X or O."),
        }
    }
}

fn moves(player:char, computer: char , spaces:&mut[char ; 9]){
    if player == 'X'{
        loop{
            player_move(spaces,player);
            draw_board(spaces);
            if check(spaces , player , computer) {break;}
            computer_move(spaces, player, computer);
            if check(spaces , player , computer) {break;}
        }
    }
    else{
        loop{
            computer_move(spaces, player, computer);
            if check(spaces , player , computer) {break;}
            player_move(spaces, player);
            draw_board(spaces);
            if check(spaces , player , computer){break;}
        }
    }
}

fn check(spaces:&[char ; 9] , player: char , computer: char) -> bool{
    if check_winner(spaces, player, computer) || check_draw(spaces){return true;}
    return false;
}

fn player_move(spaces:&mut[char ; 9] , player:char){
    loop{
        print!("Enter a spot to place a marker(1-9): ");
        io::stdout().flush().unwrap();

        let mut input = String::new();
        io::stdin().read_line(&mut input).expect("Failed to read line.");

        match input.trim().parse::<usize>(){
            Ok(num @ 1..=9) if spaces[num - 1] == ' '=>{
                spaces[num - 1] = player;
                break;
            }
            _ =>{
                println!("Invalid input. Please enter a number from 1 to 9.");
            }
        }
    }
}

fn computer_move(spaces:&mut[char ; 9] , player:char , computer:char){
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
    if bestmove != -1{
        spaces[bestmove as usize] = computer;
    }
    draw_board(spaces);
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

const WIN_LINES: [[usize; 3]; 8] = [[0 , 1 , 2] , [3 , 4 , 5] , [6 , 7 , 8] ,[0 , 3 , 6] ,[1 , 4 , 7] , [2 , 5 , 8] , [0 , 4 , 8] , [2 , 4 , 6]];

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

fn check_winner(spaces:&[char ; 9] , player: char , computer:char) -> bool{
    for[a , b , c] in WIN_LINES{
        let marker = spaces[a];
        if marker != ' ' && marker == spaces[b] && marker == spaces[c]{
            if marker == computer{
                println!("You lose");
                return true;
            }
            else if marker == player{
                println!("YOU WON!!!");
                return true;
            }
        }
    }
    false
}

fn check_draw(spaces:&[char ; 9])-> bool{
    for i in 0..9{
        if spaces[i] == ' '{
            return false;
        }
    }
    println!("It's a Tie");
    true
}

fn clear_screen() {
    print!("\x1b[2J\x1b[H");
    let _ = io::stdout().flush();
}