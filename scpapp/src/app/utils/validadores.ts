import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class Validadores {
  
  // --- VALIDAÇÕES EXISTENTES ---
  
  static cpfValido(control: AbstractControl): ValidationErrors | null {
    const cpf = control.value?.replace(/\D/g, '');
    if (!cpf) return null;

    if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return { cpfInvalido: true };

    let soma = 0;
    let resto;

    for (let i = 1; i <= 9; i++) soma = soma + parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;

    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return { cpfInvalido: true };

    soma = 0;
    for (let i = 1; i <= 10; i++) soma = soma + parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;

    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return { cpfInvalido: true };

    return null;
  }
// logica para verificar se as senhas são iguais, para ser usado no cadastro e na redefinição de senha
  static senhasIguais(controlName: string, matchingControlName: string): ValidatorFn {
     return (abstractControl: AbstractControl): ValidationErrors | null => {
      const control = abstractControl.get(controlName);
      const matchingControl = abstractControl.get(matchingControlName);

      if (matchingControl?.errors && !matchingControl.errors['mustMatch']) return null;

      if (control?.value !== matchingControl?.value) {
        matchingControl?.setErrors({ mustMatch: true });
        return { mustMatch: true };
      } else {
        matchingControl?.setErrors(null);
        return null;
      }
    };
  }

  /**
   * Valida se a data fornecida resulta em uma idade maior ou igual a especificada.
   * @param minAnos Idade mínima requerida.
   */
  static idadeMinima(minAnos: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null; // Se estiver vazio, deixa o 'required' validar

      const dataNascimento = new Date(control.value);
      const hoje = new Date();
      
      let idade = hoje.getFullYear() - dataNascimento.getFullYear();
      const m = hoje.getMonth() - dataNascimento.getMonth();
      
      // Ajusta a idade se ainda não fez aniversário este ano
      if (m < 0 || (m === 0 && hoje.getDate() < dataNascimento.getDate())) {
        idade--;
      }

      return idade >= minAnos ? null : { menorDeIdade: { required: minAnos, actual: idade } };
    };
  }

  /**
   * Valida se a data inserida é maior que a data atual (Data Futura).
   */
  static dataFutura(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;

    const inputDate = new Date(control.value);
    const hoje = new Date();

    // Zera as horas para comparar apenas o dia
    hoje.setHours(0, 0, 0, 0);

    return inputDate > hoje ? null : { dataNaoFutura: true };
  }
}

// import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// export class Validadores {
//   // Validação matemática do CPF
//   static cpfValido(control: AbstractControl): ValidationErrors | null {
//     const cpf = control.value?.replace(/\D/g, '');
//     if (!cpf) return null;

//     if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return { cpfInvalido: true };

//     let soma = 0;
//     let resto;

//     for (let i = 1; i <= 9; i++) soma = soma + parseInt(cpf.substring(i - 1, i)) * (11 - i);
//     resto = (soma * 10) % 11;

//     if (resto === 10 || resto === 11) resto = 0;
//     if (resto !== parseInt(cpf.substring(9, 10))) return { cpfInvalido: true };

//     soma = 0;
//     for (let i = 1; i <= 10; i++) soma = soma + parseInt(cpf.substring(i - 1, i)) * (12 - i);
//     resto = (soma * 10) % 11;

//     if (resto === 10 || resto === 11) resto = 0;
//     if (resto !== parseInt(cpf.substring(10, 11))) return { cpfInvalido: true };

//     return null;
//   }

//   // Validação de senhas iguais
//   static senhasIguais(controlName: string, matchingControlName: string): ValidatorFn {
//     return (abstractControl: AbstractControl): ValidationErrors | null => {
//       const control = abstractControl.get(controlName);
//       const matchingControl = abstractControl.get(matchingControlName);

//       if (matchingControl?.errors && !matchingControl.errors['mustMatch']) return null;

//       if (control?.value !== matchingControl?.value) {
//         matchingControl?.setErrors({ mustMatch: true });
//         return { mustMatch: true };
//       } else {
//         matchingControl?.setErrors(null);
//         return null;
//       }
//     };
//   }
// }