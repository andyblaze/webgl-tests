<?php 
$random = '?r=' . mt_rand();
$view = file_get_contents('view.html');
$view = str_replace('{{random}}', $random, $view);
echo $view;
