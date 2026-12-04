package com.scp.scpapi.ods;

import org.springframework.stereotype.Service;

@Service
public class OdsMapper {

    public Ods toModelo(OdsDto objeto) {
        return new Ods(
                objeto.id(),
                null //
        );
    }

    public OdsDto toDto(Ods objeto) {
        return new OdsDto(
                objeto.getId() //
        );
    }
}
