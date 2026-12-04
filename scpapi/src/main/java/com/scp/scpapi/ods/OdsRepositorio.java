package com.scp.scpapi.ods;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OdsRepositorio extends JpaRepository<Ods, Long> {

}