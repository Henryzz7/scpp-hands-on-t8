package com.scp.scpapi.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.scp.scpapi.seguranca.PerfilUsuarioService;
import com.scp.scpapi.seguranca.TokenFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final PerfilUsuarioService perfilUsuarioServico;
    private final TokenFilter tokenFilter;

    public SecurityConfig(
            PerfilUsuarioService perfilUsuarioServico,
            TokenFilter tokenFilter) {
        this.perfilUsuarioServico = perfilUsuarioServico;
        this.tokenFilter = tokenFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable()) // Libera POST/PUT (para testes)

            // utilizado para JMT
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            // garante uso do seu UserDetailsService + BCrypt
            .authenticationProvider(authProvider())

            // seu filtro JWT antes do filtro padrão de login/senha
            .addFilterBefore(tokenFilter, UsernamePasswordAuthenticationFilter.class)

            // modo teste: libera tudo
            .authorizeHttpRequests(auth -> auth
                //modo teste
                .anyRequest().permitAll())

                //INSERIR QUANDO SAIR DOS TESTES

                // .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                // .requestMatchers(HttpMethod.POST, "/login/autenticar").permitAll()
                // -> inserir cadastro quando tiver
                // .anyRequest().authenticated())
            .build();
    }

    @Bean
    AuthenticationManager authManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    UserDetailsService udService() {
        return perfilUsuarioServico;
    }

    @Bean
    BCryptPasswordEncoder passEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    DaoAuthenticationProvider authProvider() {
        var provider = new DaoAuthenticationProvider(udService());
        provider.setPasswordEncoder(passEncoder());
        return provider;
    }
}
