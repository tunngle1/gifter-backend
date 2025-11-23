export function validateRoomCode(code: string): boolean {
    return /^[A-Z0-9]{6}$/.test(code);
}

export function validatePassword(password: string): boolean {
    return password.length >= 4;
}

export function validateBirthday(birthday: string): boolean {
    const date = new Date(birthday);
    return !isNaN(date.getTime()) && date < new Date();
}
