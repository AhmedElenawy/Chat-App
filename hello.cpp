#include<iostream>
using namespace std;
bool search(int [], int, int, int &);

int main(){
    /// Write your code here
    int size;
    int target;
    int index;
    cin >> size;

    int arr[size];
    for (int i = 0; i < size; i++)
        cin >> arr[i];
    cin >> target;
    
    bool exist = search(arr, size, target, index);
    if(exist == 1){
        cout << index;
    } else {
        cout << "not found";
    }   

    return 0;
}

bool search(int arr[], int size, int target, int &index) {
    /// Write your code here
    for(int i =0; i < size; i++){
        if(arr[i] == target){
            index = i;
            return 1;
        }
    }
    return 0;
}