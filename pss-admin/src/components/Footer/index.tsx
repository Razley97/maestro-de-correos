import React from 'react';
import Facebook from '../../assets/icons/facebook.png';
import Linkedin from '../../assets/icons/linkedin.png';
import Youtube from '../../assets/icons/youtube.png';
import Instagram from '../../assets/icons/instagram.png';
import GMobility from '../../assets/icons/GMobility.png';
import { Divider, Typography } from 'antd';
import { useMediaPredicate } from 'react-media-hook';
export default function Footer() {
  const biggerThan900 = useMediaPredicate('(min-width: 900px)');
  return (
    <div>
      <div
        style={{
          width: '100%',
          backgroundColor: 'black',
          height: '100px',
          display: 'flex',
          justifyContent: biggerThan900 ? 'space-between' : undefined,
          alignItems: biggerThan900 ? 'center' : undefined,
          marginTop: '210px',
          flexDirection: biggerThan900 ? undefined : 'column',
          paddingTop: biggerThan900 ? undefined : '40px',
        }}
      >
        <div>
          <img
            style={{
              marginLeft: biggerThan900 ? '150px' : '15px',
              paddingBottom: '15px',
            }}
            alt="main-logo-gama-mobility"
            src={GMobility}
          />
        </div>
        <div>
          <img style={{ marginLeft: '10px' }} alt="social-media-facebook-icon" src={Facebook} />
          <img style={{ marginLeft: '10px' }} alt="social-media-linkedin-icon" src={Linkedin} />
          <img style={{ marginLeft: '10px' }} alt="social-media-youtube-icon" src={Youtube} />
          <img
            style={{
              marginLeft: '10px',
              marginRight: biggerThan900 ? '150px' : undefined,
            }}
            alt="social-media-instagram-icon"
            src={Instagram}
          />
        </div>
      </div>
      <Divider style={{ margin: 0, backgroundColor: 'rgba(38, 38, 38, 1)' }} />
      <div
        style={{
          width: '100%',
          height: '64px',
          backgroundColor: 'black',
          display: 'flex',
          justifyContent: biggerThan900 ? 'space-between' : undefined,
          alignItems: biggerThan900 ? 'center' : undefined,
          flexDirection: biggerThan900 ? undefined : 'column',
          paddingTop: '15px',
        }}
      >
        <div
          style={{
            display: 'flex',
            width: biggerThan900 ? '100%' : '300px',
            paddingLeft: biggerThan900 ? '0px' : '15px',
          }}
        >
          <Typography
            style={{
              color: '#D9D9D9',
              marginLeft: biggerThan900 ? '150px' : '0px',
              fontSize: biggerThan900 ? '14px' : '10px',
            }}
          >
            Avisos Legales
          </Typography>
          <Divider
            style={{
              backgroundColor: 'rgba(38, 38, 38, 1)',
              marginTop: '5px',
              fontSize: biggerThan900 ? '14px' : '10px',
            }}
            type="vertical"
          />
          <Typography
            style={{
              color: '#D9D9D9',
              fontSize: biggerThan900 ? '14px' : '10px',
            }}
          >
            Políticas de Privacidad
          </Typography>
          <Divider
            style={{
              backgroundColor: 'rgba(38, 38, 38, 1)',
              marginTop: '5px',
              fontSize: biggerThan900 ? '14px' : '10px',
            }}
            type="vertical"
          />
          <Typography
            style={{
              color: '#D9D9D9',
              fontSize: biggerThan900 ? '14px' : '10px',
            }}
          >
            Canal de Denuncias
          </Typography>
        </div>
        <div
          style={{
            paddingLeft: biggerThan900 ? '0x' : '15px',
            width: biggerThan900 ? '35%' : '270px',
          }}
        >
          <Typography
            style={{
              color: '#D9D9D9',
              marginRight: biggerThan900 ? '0px' : '0px',
              fontSize: biggerThan900 ? '14px' : '10px',
            }}
          >
            © 2023 GAMALEASING. Todos los derechos reservados.
          </Typography>
        </div>
      </div>
    </div>
  );
}
