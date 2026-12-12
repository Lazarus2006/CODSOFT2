#include <iostream>
#include <cstdlib>
#include <climits>
#include <limits>

#ifdef _WIN32
    void clear(){
        system("cls");
    }
#else
    void clear(){
        system("clear");
    }
#endif

using namespace std;
void computer_move(char *spaces , char player ,char computer);
int minimax(char *spaces , bool ismaximizing , char computer , char player , int alpha , int beta);

void draw_board(char *spaces){
    clear();
    std::cout << "   |   |   \n";
    std::cout << " " << spaces[0] << " | "<< spaces[1] << " | "<< spaces[2] << " \n";
    std::cout << "___|___|___\n";
    std::cout << "   |   |   \n";
    std::cout << " " << spaces[3] << " | "<< spaces[4] << " | "<< spaces[5] << " \n";
    std::cout << "___|___|___\n";
    std::cout << "   |   |   \n";
    std::cout << " " << spaces[6] << " | "<< spaces[7] << " | "<< spaces[8] << " \n";
    std::cout << "   |   |   \n";
}

void player_move(char *spaces, char player){
    int number = -1;
    while(true){
        std::cout << "Enter a spot to place a marker(1-9): ";
        if(!(cin >> number)){
            cin.clear();
            cin.ignore(numeric_limits < streamsize >::max() , '\n');
            cout << "Please enter a valid number only" << endl;
            continue;
        }
        cin.ignore(numeric_limits<streamsize>::max(), '\n');
        if(number < 1 || number > 9){
            cout << "Please enter a valid number only" << endl;
            continue;
        }
        
        int index = number - 1;
        if(spaces[index] == ' '){
            spaces[index] = player;
            break;
        }
        else{
            cout << "That spot is already taken , please pick a different spot" << endl;
        }
    }
}

bool check_winner(char *spaces , char player){
    if(spaces[0] != ' ' && spaces[0] == spaces[1] && spaces[1] == spaces[2]){
        spaces[0] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else if(spaces[3] != ' ' && spaces[3] == spaces[4] && spaces[4] == spaces[5]){
        spaces[3] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else if(spaces[6] != ' ' && spaces[6] == spaces[7] && spaces[7] == spaces[8]){
        spaces[6] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else if(spaces[0] != ' ' && spaces[0] == spaces[3] && spaces[3] == spaces[6]){
        spaces[0] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else if(spaces[1] != ' ' && spaces[1] == spaces[4] && spaces[4] == spaces[7]){
        spaces[1] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else if(spaces[2] != ' ' && spaces[2] == spaces[5] && spaces[5] == spaces[8]){
        spaces[2] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else if(spaces[0] != ' ' && spaces[0] == spaces[4] && spaces[4] == spaces[8]){
        spaces[0] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else if(spaces[2] != ' ' && spaces[2] == spaces[4] && spaces[4] == spaces[6]){
        spaces[2] == player ? std::cout << "YOU WON!!!\n" : std::cout << "You lose\n";
    }
    else{
        return false;
    };
    return true;
}

bool check_draw(char *spaces){
    for (int i = 0 ; i < 9 ; i++){
        if(spaces[i] == ' '){
            return false;
        }
    }
    std::cout << "It's a Tie\n";
    return true;
}   

void computer_move(char *spaces , char player ,char computer){
    int bestscore = INT_MIN;
    int bestmove = -1;
    int alpha = INT_MIN;
    int beta = INT_MAX;
    for(int i = 0; i < 9 ; i++){
        if(spaces[i] == ' '){
            spaces[i] = computer;
            int move_score = minimax(spaces , false , computer , player, alpha , beta);
            spaces[i] = ' ';
            if(move_score >= bestscore){
                bestmove = i;
                bestscore = move_score;
            }        
        }
    }
    if(bestmove != -1){
        spaces[bestmove] = computer;    
    }
    draw_board(spaces);
}


void choose_sign(char &player , char &computer){
    char sign;
    while(true){;
        cout << "Choose your sign( O / X ): ";
        if(!(cin >> sign)){
            cin.clear();
            cin.ignore(numeric_limits<streamsize>::max(), '\n');
            cout << "Please enter a valid input";
            continue;
        }
        cin.ignore(numeric_limits<streamsize>::max() , '\n');
        if(sign == '0' || sign == 'o' || sign == 'O'){
            player = 'O';
            computer = 'X';
            break;
        }
        else if(sign == 'X' || sign == 'x'){
            player = 'X';
            computer = 'O';
            break;
        }
        else{
            cout << "Invalid input, Try again.\n";
        }
    }
}

void moves(char player ,char computer,  char *spaces){
    if(player == 'X'){
        while(true)
        {
            player_move(spaces , player);
            draw_board(spaces);
            if(check_winner(spaces , player) || check_draw(spaces)){
                break;
            }
            computer_move(spaces , player , computer);
            if(check_winner(spaces , player) || check_draw(spaces)){
                break;
            }
        }
    }
    else{
        while(true){
            computer_move(spaces , player , computer);
            if(check_winner(spaces , player) || check_draw(spaces)){
                break;
            }
            player_move(spaces , player);
            draw_board(spaces);
            if(check_winner(spaces , player) || check_draw(spaces)){
                break;
            }
        }
    }
}


int evaluate(char *spaces , char computer , char player){
    if(spaces[0] != ' ' && spaces[0] == spaces[1] && spaces[1] == spaces[2] && spaces[0] == computer
    || spaces[3] != ' ' && spaces[3] == spaces[4] && spaces[4] == spaces[5] && spaces[3] == computer
    || spaces[6] != ' ' && spaces[6] == spaces[7] && spaces[7] == spaces[8] && spaces[6] == computer
    || spaces[0] != ' ' && spaces[0] == spaces[3] && spaces[3] == spaces[6] && spaces[0] == computer
    || spaces[1] != ' ' && spaces[1] == spaces[4] && spaces[4] == spaces[7] && spaces[1] == computer
    || spaces[2] != ' ' && spaces[2] == spaces[5] && spaces[5] == spaces[8] && spaces[2] == computer
    || spaces[0] != ' ' && spaces[0] == spaces[4] && spaces[4] == spaces[8] && spaces[0] == computer
    || spaces[2] != ' ' && spaces[2] == spaces[4] && spaces[4] == spaces[6] && spaces[2] == computer){
        return INT_MAX;
    }
    else if(spaces[0] != ' ' && spaces[0] == spaces[1] && spaces[1] == spaces[2] && spaces[0] == player
    || spaces[3] != ' ' && spaces[3] == spaces[4] && spaces[4] == spaces[5] && spaces[3] == player
    || spaces[6] != ' ' && spaces[6] == spaces[7] && spaces[7] == spaces[8] && spaces[6] == player
    || spaces[0] != ' ' && spaces[0] == spaces[3] && spaces[3] == spaces[6] && spaces[0] == player
    || spaces[1] != ' ' && spaces[1] == spaces[4] && spaces[4] == spaces[7] && spaces[1] == player
    || spaces[2] != ' ' && spaces[2] == spaces[5] && spaces[5] == spaces[8] && spaces[2] == player
    || spaces[0] != ' ' && spaces[0] == spaces[4] && spaces[4] == spaces[8] && spaces[0] == player
    || spaces[2] != ' ' && spaces[2] == spaces[4] && spaces[4] == spaces[6] && spaces[2] == player){
        return INT_MIN;
    }
    return 0;
}

int minimax(char *spaces , bool ismaximizing , char computer , char player , int alpha , int beta){
    int score = evaluate(spaces, computer , player);
    if(score != 0){
        return score;
    }
    int bestscore = ismaximizing ? INT_MIN : INT_MAX;
    bool found_move = false;
    for(int i = 0 ; i < 9; i++){
        if(spaces[i] == ' '){
            found_move = true;
            spaces[i] = ismaximizing ? computer : player;
            int move_score = minimax(spaces , !ismaximizing , computer , player , alpha , beta);
            spaces[i] = ' ';
            if(ismaximizing){
                bestscore = max(bestscore, move_score);
                alpha = max(alpha, bestscore);
            } 
            else{
                bestscore = min(bestscore, move_score);
                beta = min(beta, bestscore);
            }
            if(beta <= alpha){
                break;
            }
        }
    }
    if(!found_move){
        return 0;
    }
    return bestscore;
}

int main(){
    char player, computer;
    choose_sign(player, computer);
    char spaces[] = {' ', ' ', ' ', ' ', ' ', ' ', ' ', ' ', ' '};
    draw_board(spaces);
    moves(player, computer,  spaces);
    return 0;
}
