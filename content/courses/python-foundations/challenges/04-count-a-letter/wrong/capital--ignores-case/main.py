def count_letter(word, letter):
    count = 0
    for character in word:
        if character.lower() == letter.lower():
            count += 1
    return count
