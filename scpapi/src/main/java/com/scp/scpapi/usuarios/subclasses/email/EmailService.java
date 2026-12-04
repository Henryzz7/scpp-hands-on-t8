package com.scp.scpapi.usuarios.subclasses.email;


import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailService {
    
    private final JavaMailSender sender;

    public void sendEmail(EmailDto email){

        try {
            SimpleMailMessage mensagem = new SimpleMailMessage();
            mensagem.setFrom(email.getRemetente());
            mensagem.setTo(email.getDestinatario());
            mensagem.setSubject(email.getAssunto());
            mensagem.setText(email.getTexto());
            
            sender.send(mensagem);
        } catch (MailException me){
            throw me;
        }

    }




    
}
